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
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/guards/auth.guard.js';
import type { PublicUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/decorators/current-user.decorator.js';
import { Roles } from '../auth/decorators/roles.decorator.js';
import { RolesGuard } from '../auth/guards/roles.guard.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { ListTicketsQueryDto } from './dto/list-tickets-query.dto.js';
import { UpdateTicketStatusDto } from './dto/update-ticket-status.dto.js';
import { TicketsService } from './services/tickets.service.js';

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
  @ApiResponse({ status: 201, description: 'Ticket created' })
  @ApiResponse({ status: 403, description: 'SUPPORT cannot create tickets' })
  create(
    @CurrentUser() user: PublicUser,
    @Body() dto: CreateTicketDto,
  ) {
    return this.tickets.create(user, dto);
  }

  @Get()
  @ApiOperation({ summary: 'List tickets (USER: own, SUPPORT: all)' })
  findAll(
    @CurrentUser() user: PublicUser,
    @Query() query: ListTicketsQueryDto,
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
  @ApiResponse({ status: 403, description: 'Not SUPPORT' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  @UseGuards(RolesGuard)
  @Roles(['SUPPORT'])
  updateStatus(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() dto: UpdateTicketStatusDto,
  ) {
    return this.tickets.updateStatus(id, dto);
  }
}
