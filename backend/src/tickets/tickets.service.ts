import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicUser } from '../auth/auth.types.js';
import { authorSelect } from '../common/author.select.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type {
  CreateTicketDto,
  ListTicketsQuery,
  UpdateTicketStatusDto,
} from './tickets.schemas.js';

const isSupport = (user: PublicUser) => user.role === 'SUPPORT';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  create(user: PublicUser, dto: CreateTicketDto) {
    return this.prisma.ticket.create({
      data: { ...dto, authorId: user.id },
      include: { author: { select: authorSelect } },
    });
  }

  // USER sees only own tickets, SUPPORT sees all of them
  findAll(user: PublicUser, query: ListTicketsQuery) {
    return this.prisma.ticket.findMany({
      where: {
        status: query.status,
        category: query.category,
        ...(isSupport(user) ? {} : { authorId: user.id }),
        ...(query.search
          ? {
              OR: [
                { title: { contains: query.search, mode: 'insensitive' as const } },
                { description: { contains: query.search, mode: 'insensitive' as const } },
              ],
            }
          : {}),
      },
      orderBy: { updatedAt: 'desc' },
      include: {
        author: { select: authorSelect },
        _count: { select: { messages: true } },
      },
    });
  }

  // Returns 404 (not 403) for someone else's ticket, so its existence isn't revealed
  async findOne(user: PublicUser, id: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id },
      include: { author: { select: authorSelect } },
    });
    if (!ticket || (!isSupport(user) && ticket.authorId !== user.id)) {
      throw new NotFoundException('Ticket not found');
    }
    return ticket;
  }

  // Only SUPPORT reaches this method (checked by RolesGuard in the controller)
  async updateStatus(id: string, dto: UpdateTicketStatusDto) {
    const exists = await this.prisma.ticket.findUnique({
      where: { id },
      select: { id: true },
    });
    if (!exists) {
      throw new NotFoundException('Ticket not found');
    }
    return this.prisma.ticket.update({
      where: { id },
      data: { status: dto.status },
      include: { author: { select: authorSelect } },
    });
  }
}
