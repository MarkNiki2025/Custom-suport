import { BadRequestException, Injectable } from '@nestjs/common';
import type { PublicUser } from '../../auth/auth.types.js';
import { authorSelect } from '../../common/author.select.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { TicketsService } from '../../tickets/services/tickets.service.js';
import type { CreateMessageDto } from '../dto/create-message.dto.js';

@Injectable()
export class MessagesService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tickets: TicketsService,
  ) {}

  async findAll(user: PublicUser, ticketId: string) {
    // Throws 404 if the ticket doesn't exist or the user has no access to it
    await this.tickets.findOne(user, ticketId);

    return this.prisma.message.findMany({
      where: { ticketId },
      orderBy: { createdAt: 'asc' }, // oldest first, like a chat
      include: { author: { select: authorSelect } },
    });
  }

  async create(user: PublicUser, ticketId: string, dto: CreateMessageDto) {
    const ticket = await this.tickets.findOne(user, ticketId);
    if (ticket.status === 'CLOSED') {
      throw new BadRequestException('Cannot add messages to a closed ticket');
    }

    // Create the message and bump the ticket's updatedAt in one transaction,
    // so tickets with recent activity move to the top of the list
    const [message] = await this.prisma.$transaction([
      this.prisma.message.create({
        data: { body: dto.body, ticketId, authorId: user.id },
        include: { author: { select: authorSelect } },
      }),
      this.prisma.ticket.update({
        where: { id: ticketId },
        data: { updatedAt: new Date() },
      }),
    ]);
    return message;
  }
}
