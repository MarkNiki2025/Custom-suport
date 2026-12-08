import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { PublicUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  createTicketSchema,
  listTicketsQuerySchema,
  updateTicketStatusSchema,
  type CreateTicketDto,
  type ListTicketsQuery,
  type UpdateTicketStatusDto,
} from './tickets.schemas.js';
import { TicketsService } from './tickets.service.js';

// All ticket routes require a logged-in user
@Controller('tickets')
@UseGuards(AuthGuard)
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post()
  create(
    @CurrentUser() user: PublicUser,
    @Body(new ZodValidationPipe(createTicketSchema)) dto: CreateTicketDto,
  ) {
    return this.tickets.create(user, dto);
  }

  @Get()
  findAll(
    @CurrentUser() user: PublicUser,
    @Query(new ZodValidationPipe(listTicketsQuerySchema)) query: ListTicketsQuery,
  ) {
    return this.tickets.findAll(user, query);
  }

  @Get(':id')
  findOne(
    @CurrentUser() user: PublicUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.tickets.findOne(user, id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles(['SUPPORT'])
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body(new ZodValidationPipe(updateTicketStatusSchema))
    dto: UpdateTicketStatusDto,
  ) {
    return this.tickets.updateStatus(id, dto);
  }
}
