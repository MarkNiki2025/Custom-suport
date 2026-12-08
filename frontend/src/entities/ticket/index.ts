export type {
  Ticket,
  TicketAuthor,
  TicketCategory,
  TicketFilters,
  TicketStatus,
} from "./model/types";
export {
  TICKET_CATEGORIES,
  TICKET_CATEGORY_LABELS,
  TICKET_STATUSES,
  TICKET_STATUS_LABELS,
} from "./model/types";
export {
  createTicketSchema,
  updateTicketStatusSchema,
  type CreateTicketDto,
  type UpdateTicketStatusDto,
} from "./model/schemas";
export { createTicket, getTicket, getTickets, updateTicketStatus } from "./api/ticket.api";
export { ticketKeys, useTicketQuery, useTicketsQuery } from "./api/ticket.queries";
export { TicketCard } from "./ui/TicketCard";
export { TicketStatusBadge } from "./ui/TicketStatusBadge";
