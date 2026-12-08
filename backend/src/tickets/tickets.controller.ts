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
import {
  ApiCookieAuth,
  ApiOperation,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard.js';
import type { PublicUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { Roles } from '../auth/roles.decorator.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { ApiZodBody } from '../common/swagger.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import { TicketCategory, TicketStatus } from '../generated/prisma/client.js';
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
@ApiTags('tickets')
@ApiCookieAuth()
@ApiResponse({ status: 401, description: 'Not authenticated' })
@Controller('tickets')
@UseGuards(AuthGuard)
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(['USER']) // only customers create tickets; SUPPORT answers them
  @ApiOperation({ summary: 'Create a ticket (customer only)' })
  @ApiZodBody(createTicketSchema)
  @ApiResponse({ status: 201, description: 'Ticket created' })
  @ApiResponse({ status: 403, description: 'SUPPORT cannot create tickets' })
  create(
    @CurrentUser() user: PublicUser,
    @Body(new ZodValidationPipe(createTicketSchema)) dto: CreateTicketDto,
  ) {
    return this.tickets.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tickets (USER: own, SUPPORT: all)' })
  @ApiQuery({ name: 'status', required: false, enum: TicketStatus })
  @ApiQuery({
    name: 'search',
    required: false,
    description: 'Case-insensitive search in title and description',
  })
  @ApiQuery({ name: 'category', required: false, enum: TicketCategory })
  findAll(
    @CurrentUser() user: PublicUser,
    @Query(new ZodValidationPipe(listTicketsQuerySchema)) query: ListTicketsQuery,
  ) {
    return this.tickets.findAll(user, query);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get a ticket (author or SUPPORT)' })
  @ApiResponse({ status: 404, description: 'Not found or not yours' })
  findOne(
    @CurrentUser() user: PublicUser,
    @Param('id', ParseUUIDPipe) id: string,
  ) {
    return this.tickets.findOne(user, id);
  }

  @Patch(':id/status')
  @ApiOperation({ summary: 'Change ticket status (SUPPORT only)' })
  @ApiZodBody(updateTicketStatusSchema)
  @ApiResponse({ status: 403, description: 'Not SUPPORT' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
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
