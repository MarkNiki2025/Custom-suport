import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { customer, otherCustomer, support } from '../../test-utils/fixtures.js';
import { DEFAULT_PAGE_SIZE } from '../tickets.constants.js';
import { TicketsService } from './tickets.service.js';

const ticketOf = (authorId: string) => ({
  id: 'ticket-1',
  title: 'Не проходить оплата',
  status: 'OPEN',
  authorId,
});

describe('TicketsService — access rules', () => {
  const prisma = {
    ticket: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      create: vi.fn(),
      count: vi.fn(),
    },
    $transaction: vi.fn(),
  };
  const service = new TicketsService(prisma as unknown as PrismaService);

  // `where` passed to findMany in the last findAll() call
  const lastWhere = () => prisma.ticket.findMany.mock.calls[0][0].where;

  beforeEach(() => {
    vi.resetAllMocks();
    // $transaction([a, b]) simply awaits both queries
    prisma.$transaction.mockImplementation((queries: Promise<unknown>[]) => Promise.all(queries));
    prisma.ticket.findMany.mockResolvedValue([]);
    prisma.ticket.count.mockResolvedValue(0);
  });

  describe('findAll (GET /tickets)', () => {
    it('limits a customer to own tickets', async () => {
      await service.findAll(customer, {});
      expect(lastWhere().authorId).toBe(customer.id);
    });

    it('does not limit SUPPORT by author', async () => {
      await service.findAll(support, {});
      expect(lastWhere()).not.toHaveProperty('authorId');
    });

    it('applies the status filter and case-insensitive title search', async () => {
      await service.findAll(support, { status: 'OPEN', search: 'оплата' });

      expect(lastWhere().status).toBe('OPEN');
      expect(lastWhere().title).toEqual({ contains: 'оплата', mode: 'insensitive' });
    });

    it('keeps the author restriction for a customer even with filters', async () => {
      await service.findAll(customer, { status: 'OPEN', search: 'x' });
      expect(lastWhere().authorId).toBe(customer.id);
    });

    it('counts total with the same filter (a customer never sees the total of all tickets)', async () => {
      await service.findAll(customer, {});
      expect(prisma.ticket.count).toHaveBeenCalledWith({ where: lastWhere() });
    });
  });

  describe('findAll pagination', () => {
    it('uses page 1 and the default page size when not given', async () => {
      const result = await service.findAll(support, {});

      const args = prisma.ticket.findMany.mock.calls[0][0];
      expect(args.skip).toBe(0);
      expect(args.take).toBe(DEFAULT_PAGE_SIZE);
      expect(result).toMatchObject({ page: 1, limit: DEFAULT_PAGE_SIZE });
    });

    it('skips previous pages and returns the page count', async () => {
      prisma.ticket.findMany.mockResolvedValue([ticketOf(customer.id)]);
      prisma.ticket.count.mockResolvedValue(25);

      const result = await service.findAll(support, { page: 3, limit: 10 });

      const args = prisma.ticket.findMany.mock.calls[0][0];
      expect(args.skip).toBe(20);
      expect(args.take).toBe(10);
      expect(result).toEqual({
        items: [ticketOf(customer.id)],
        total: 25,
        page: 3,
        limit: 10,
        totalPages: 3,
      });
    });
  });

  describe('findOne (GET /tickets/:id)', () => {
    it('returns own ticket to the author', async () => {
      prisma.ticket.findUnique.mockResolvedValue(ticketOf(customer.id));
      await expect(service.findOne(customer, 'ticket-1')).resolves.toMatchObject({
        authorId: customer.id,
      });
    });

    it("hides someone else's ticket from a customer with 404", async () => {
      prisma.ticket.findUnique.mockResolvedValue(ticketOf(otherCustomer.id));
      await expect(service.findOne(customer, 'ticket-1')).rejects.toThrow(NotFoundException);
    });

    it('returns any ticket to SUPPORT', async () => {
      prisma.ticket.findUnique.mockResolvedValue(ticketOf(otherCustomer.id));
      await expect(service.findOne(support, 'ticket-1')).resolves.toBeDefined();
    });

    it('returns 404 for a ticket that does not exist', async () => {
      prisma.ticket.findUnique.mockResolvedValue(null);
      await expect(service.findOne(support, 'missing')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create (POST /tickets)', () => {
    it('always sets the author to the current user', async () => {
      prisma.ticket.create.mockResolvedValue({});
      await service.create(customer, {
        title: 'Title',
        description: 'Description',
        category: 'BILLING',
      });

      const { data } = prisma.ticket.create.mock.calls[0][0];
      expect(data.authorId).toBe(customer.id);
    });
  });

  describe('updateStatus (PATCH /tickets/:id/status)', () => {
    it('returns 404 for a ticket that does not exist', async () => {
      prisma.ticket.findUnique.mockResolvedValue(null);
      await expect(service.updateStatus('missing', { status: 'CLOSED' })).rejects.toThrow(
        NotFoundException,
      );
      expect(prisma.ticket.update).not.toHaveBeenCalled();
    });
  });
});
