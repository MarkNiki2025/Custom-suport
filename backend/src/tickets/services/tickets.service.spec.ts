import { NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { customer, otherCustomer, support } from '../../test-utils/fixtures.js';
import { TicketsService } from './tickets.service.js';

const ticketOf = (authorId: string) => ({
  id: 'ticket-1',
  title: 'Не проходить оплата',
  status: 'OPEN',
  authorId,
});

describe('TicketsService — access rules', () => {
  const prisma = {
    ticket: { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), create: vi.fn() },
  };
  const service = new TicketsService(prisma as unknown as PrismaService);

  beforeEach(() => {
    vi.resetAllMocks();
  });

  describe('findAll (GET /tickets)', () => {
    it('limits a customer to own tickets', async () => {
      prisma.ticket.findMany.mockResolvedValue([]);
      await service.findAll(customer, {});

      const { where } = prisma.ticket.findMany.mock.calls[0][0];
      expect(where.authorId).toBe(customer.id);
    });

    it('does not limit SUPPORT by author', async () => {
      prisma.ticket.findMany.mockResolvedValue([]);
      await service.findAll(support, {});

      const { where } = prisma.ticket.findMany.mock.calls[0][0];
      expect(where).not.toHaveProperty('authorId');
    });

    it('applies the status filter and case-insensitive title search', async () => {
      prisma.ticket.findMany.mockResolvedValue([]);
      await service.findAll(support, { status: 'OPEN', search: 'оплата' });

      const { where } = prisma.ticket.findMany.mock.calls[0][0];
      expect(where.status).toBe('OPEN');
      expect(where.title).toEqual({ contains: 'оплата', mode: 'insensitive' });
    });

    it('keeps the author restriction for a customer even with filters', async () => {
      prisma.ticket.findMany.mockResolvedValue([]);
      await service.findAll(customer, { status: 'OPEN', search: 'x' });

      const { where } = prisma.ticket.findMany.mock.calls[0][0];
      expect(where.authorId).toBe(customer.id);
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
