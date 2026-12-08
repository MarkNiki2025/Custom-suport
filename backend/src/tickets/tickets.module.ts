import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TicketsController } from './tickets.controller.js';
import { TicketsService } from './services/tickets.service.js';

@Module({
  imports: [AuthModule],
  controllers: [TicketsController],
  providers: [TicketsService],
  // Exported for MessagesService, which reuses the ticket access check
  exports: [TicketsService],
})
export class TicketsModule {}
