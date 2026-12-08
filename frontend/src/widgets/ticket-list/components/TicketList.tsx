"use client";

import { PageLoader } from "@/components";
import { useTicketsQuery, type TicketFilters } from "@/entities/ticket";
import { TicketCard } from "./TicketCard";

// List of tickets with loading / error / empty states.
// USER gets own tickets, SUPPORT gets all (filtered on the backend)
export function TicketList({ filters = {} }: { filters?: TicketFilters }) {
  const { data: tickets, isPending, error } = useTicketsQuery(filters);

  if (isPending) return <PageLoader />;
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;
  if (tickets.length === 0) {
    return <p className="text-sm text-muted-foreground">Звернень поки немає</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {tickets.map((ticket) => (
        <li key={ticket.id}>
          <TicketCard ticket={ticket} />
        </li>
      ))}
    </ul>
  );
}
