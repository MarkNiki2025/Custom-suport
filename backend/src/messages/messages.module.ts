import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TicketsModule } from '../tickets/tickets.module.js';
import { MessagesController } from './messages.controller.js';
import { MessagesService } from './services/messages.service.js';

@Module({
  imports: [AuthModule, TicketsModule],
  controllers: [MessagesController],
  providers: [MessagesService],
})
export class MessagesModule {}
