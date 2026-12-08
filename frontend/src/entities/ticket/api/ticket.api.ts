import { http, toQueryString } from "@/shared/api";
import type { CreateTicketDto, UpdateTicketStatusDto } from "../model/schemas";
import type { Ticket, TicketFilters } from "../model/types";

export const getTickets = (filters: TicketFilters = {}) =>
  http<Ticket[]>(`/tickets${toQueryString(filters)}`);

export const getTicket = (id: string) => http<Ticket>(`/tickets/${id}`);

export const createTicket = (dto: CreateTicketDto) =>
  http<Ticket>("/tickets", { method: "POST", body: JSON.stringify(dto) });

export const updateTicketStatus = (id: string, dto: UpdateTicketStatusDto) =>
  http<Ticket>(`/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(dto),
  });
