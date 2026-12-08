"use client";

import type { TicketStatus } from "@/entities/ticket";

// TODO: build the status select (render only for SUPPORT)
// - options: TICKET_STATUSES with TICKET_STATUS_LABELS from @/entities/ticket
// - on change: useChangeTicketStatus(ticketId).mutate(newStatus)
export function TicketStatusSelect({
  ticketId,
  status,
}: {
  ticketId: string;
  status: TicketStatus;
}) {
  return (
    <p className="text-sm text-muted-foreground" data-ticket-id={ticketId}>
      TODO: зміна статусу (зараз {status})
    </p>
  );
}
