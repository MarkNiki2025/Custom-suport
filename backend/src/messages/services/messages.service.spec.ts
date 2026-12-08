import { BadRequestException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { PrismaService } from '../../prisma/prisma.service.js';
import { customer } from '../../test-utils/fixtures.js';
import type { TicketsService } from '../../tickets/services/tickets.service.js';
import { MessagesService } from './messages.service.js';

describe('MessagesService — access rules', () => {
  const prisma = {
    message: { findMany: vi.fn(), create: vi.fn() },
    ticket: { update: vi.fn() },
    $transaction: vi.fn(),
  };
  const tickets = { findOne: vi.fn() };
  const service = new MessagesService(
    prisma as unknown as PrismaService,
    tickets as unknown as TicketsService,
  );

  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("does not return messages of someone else's ticket (404 from the ticket check)", async () => {
    tickets.findOne.mockRejectedValue(new NotFoundException('Ticket not found'));

    await expect(service.findAll(customer, 'ticket-1')).rejects.toThrow(NotFoundException);
    expect(prisma.message.findMany).not.toHaveBeenCalled();
  });

  it("does not allow writing into someone else's ticket", async () => {
    tickets.findOne.mockRejectedValue(new NotFoundException('Ticket not found'));

    await expect(service.create(customer, 'ticket-1', { body: 'hi' })).rejects.toThrow(
      NotFoundException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('does not allow writing into a closed ticket', async () => {
    tickets.findOne.mockResolvedValue({ id: 'ticket-1', status: 'CLOSED' });

    await expect(service.create(customer, 'ticket-1', { body: 'hi' })).rejects.toThrow(
      BadRequestException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('saves a message from the current user into an open ticket', async () => {
    tickets.findOne.mockResolvedValue({ id: 'ticket-1', status: 'OPEN' });
    const saved = { id: 'message-1', body: 'hi', authorId: customer.id };
    prisma.$transaction.mockResolvedValue([saved, {}]);

    await expect(service.create(customer, 'ticket-1', { body: 'hi' })).resolves.toEqual(saved);

    const { data } = prisma.message.create.mock.calls[0][0];
    expect(data).toMatchObject({ body: 'hi', ticketId: 'ticket-1', authorId: customer.id });
  });
});
