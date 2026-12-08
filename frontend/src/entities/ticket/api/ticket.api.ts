import { http, toQueryString } from "@/shared/api";
import type { CreateTicketDto, UpdateTicketStatusDto } from "../model/schemas";
import type { PaginatedTickets, Ticket, TicketFilters } from "../model/types";

export const getTickets = ({ page, limit, ...filters }: TicketFilters = {}) =>
  http<PaginatedTickets>(
    `/tickets${toQueryString({ ...filters, page: page?.toString(), limit: limit?.toString() })}`,
  );

export const getTicket = (id: string) => http<Ticket>(`/tickets/${id}`);

export const createTicket = (dto: CreateTicketDto) =>
  http<Ticket>("/tickets", { method: "POST", body: JSON.stringify(dto) });

export const updateTicketStatus = (id: string, dto: UpdateTicketStatusDto) =>
  http<Ticket>(`/tickets/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify(dto),
  });
