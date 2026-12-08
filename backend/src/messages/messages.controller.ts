import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard.js';
import type { PublicUser } from '../auth/auth.types.js';
import { CurrentUser } from '../auth/current-user.decorator.js';
import { ZodValidationPipe } from '../common/zod-validation.pipe.js';
import {
  createMessageSchema,
  type CreateMessageDto,
} from './messages.schemas.js';
import { MessagesService } from './messages.service.js';

// Messages are nested under a ticket: /tickets/:ticketId/messages
@Controller('tickets/:ticketId/messages')
@UseGuards(AuthGuard)
export class MessagesController {
  constructor(private readonly messages: MessagesService) {}

  @Get()
  findAll(
    @CurrentUser() user: PublicUser,
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
  ) {
    return this.messages.findAll(user, ticketId);
  }

  @Post()
  create(
    @CurrentUser() user: PublicUser,
    @Param('ticketId', ParseUUIDPipe) ticketId: string,
    @Body(new ZodValidationPipe(createMessageSchema)) dto: CreateMessageDto,
  ) {
    return this.messages.create(user, ticketId, dto);
  }
}
