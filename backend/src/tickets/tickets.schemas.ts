import { z } from 'zod';
import { TicketCategory, TicketStatus } from '../generated/prisma/client.js';

export const createTicketSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(200),
  description: z.string().trim().min(1, 'Description is required').max(5000),
  category: z.enum(TicketCategory).default(TicketCategory.GENERAL),
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(TicketStatus),
});

// Optional filters: GET /tickets?status=OPEN&search=login&category=TECHNICAL
export const listTicketsQuerySchema = z.object({
  status: z.enum(TicketStatus).optional(),
  category: z.enum(TicketCategory).optional(),
  // Empty "?search=" is treated as no search
  search: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((value) => value || undefined),
});

export type CreateTicketDto = z.infer<typeof createTicketSchema>;
export type UpdateTicketStatusDto = z.infer<typeof updateTicketStatusSchema>;
export type ListTicketsQuery = z.infer<typeof listTicketsQuerySchema>;
