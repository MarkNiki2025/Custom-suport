import { useQuery } from "@tanstack/react-query";
import type { TicketFilters } from "../model/types";
import { getTicket, getTickets } from "./ticket.api";

// Query keys: invalidate ticketKeys.all to refresh every ticket query at once
export const ticketKeys = {
  all: ["tickets"] as const,
  list: (filters: TicketFilters = {}) => [...ticketKeys.all, "list", filters] as const,
  detail: (id: string) => [...ticketKeys.all, "detail", id] as const,
};

export function useTicketsQuery(filters: TicketFilters = {}) {
  return useQuery({
    queryKey: ticketKeys.list(filters),
    queryFn: () => getTickets(filters),
  });
}

type Options = {
  refetchInterval?: number | false; // set to poll for status changes
};

export function useTicketQuery(id: string, options: Options = {}) {
  return useQuery({
    queryKey: ticketKeys.detail(id),
    queryFn: () => getTicket(id),
    ...options,
  });
}
