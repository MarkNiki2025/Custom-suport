import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCookieAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { AuthGuard } from '../auth/auth.guard.js';
import type { PublicUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { ApiZodBody } from '../common/swagger.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  createMessageSchema,
  type CreateMessageDto,
} from './messages.schemas.js';
import { MessagesService } from './messages.service.js';

// Messages are nested under a ticket: /tickets/:ticketId/messages
@ApiTags('messages')
@ApiCookieAuth()
@ApiResponse({ status: 401, description: 'Not authenticated' })
@ApiResponse({ status: 404, description: 'Ticket not found or not yours' })
@Controller('tickets/:ticketId/messages')
@UseGuards(AuthGuard)
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  @ApiOperation({ summary: 'List messages of a ticket (oldest first)' })
  findAll(
    @CurrentUser() user: PublicUser,
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ) {
    return this.messages.findAll(user, ticketId);
  }

  @Post()
  @ApiOperation({ summary: 'Add a message to a ticket' })
  @ApiZodBody(createMessageSchema)
  @ApiResponse({ status: 400, description: 'Empty message or ticket is closed' })
  create(
    @CurrentUser() user: PublicUser,
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @Body(new ZodValidationPipe(createMessageSchema)) dto: CreateMessageDto,
  ) {
    return this.messages.create(user, ticketId, dto);
  }
}
