import { z } from "zod";
import { TICKET_CATEGORIES, TICKET_STATUSES } from "../constants";

// Mirrors the backend rules, so the form shows errors before sending
export const createTicketSchema = z.object({
  title: z.string().trim().min(3, "Мінімум 3 символи").max(200),
  description: z.string().trim().min(1, "Опишіть проблему").max(5000),
  category: z.enum(TICKET_CATEGORIES, "Оберіть категорію"),
});

export const updateTicketStatusSchema = z.object({
  status: z.enum(TICKET_STATUSES),
});

export type CreateTicketDto = z.infer<typeof createTicketSchema>;
export type UpdateTicketStatusDto = z.infer<typeof updateTicketStatusSchema>;
