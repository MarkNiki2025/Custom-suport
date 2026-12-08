import { Injectable, NotFoundException } from '@nestjs/common';
import type { PublicUser } from '../../auth/auth.types.js';
import { authorSelect } from '../../common/author.select.js';
import type { Prisma } from '../../generated/prisma/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import type { CreateTicketDto } from '../dto/create-ticket.dto.js';
import type { ListTicketsQueryDto } from '../dto/list-tickets-query.dto.js';
import type { UpdateTicketStatusDto } from '../dto/update-ticket-status.dto.js';
import { DEFAULT_PAGE_SIZE } from '../tickets.constants.js';

const isSupport = (user: PublicUser) => user.role === 'SUPPORT';

@Injectable()
export class TicketsService {
  constructor(private readonly prisma: PrismaService) {}

  create(user: PublicUser, dto: CreateTicketDto) {
    return this.prisma.ticket.create({
      data: {
        title: dto.title,
        description: dto.description,
        category: dto.category,
        authorId: user.id,
      },
      include: { author: { select: authorSelect } },
    });
  }

  // USER sees only own tickets, SUPPORT sees all of them. Returns one page + total count
  async findAll(user: PublicUser, query: ListTicketsQueryDto) {
    const page = query.page ?? 1;
    const limit = query.limit ?? DEFAULT_PAGE_SIZE;

    const where: Prisma.TicketWhereInput = {
      status: query.status,
      category: query.category,
      ...(isSupport(user) ? {} : { authorId: user.id }),
      ...(query.search ? { title: { contains: query.search, mode: 'insensitive' } } : {}),
    };

    // Page and total count in one transaction, so they are consistent with each other
    const [items, total] = await this.prisma.$transaction([
      this.prisma.ticket.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        include: {
          author: { select: authorSelect },
          _count: { select: { messages: true } },
        },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.ticket.count({ where }),
    ]);

    return { items, total, page, limit, totalPages: Math.ceil(total / limit) };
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
