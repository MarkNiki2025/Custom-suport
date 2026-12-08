"use client";

import { useState } from "react";
import { NativeSelect } from "@/components";
import type { TicketStatus } from "@/entities/ticket";
import { useChangeTicketStatus } from "@/features/change-ticket-status";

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
  const [value,setValue] = useState("");
  function changeStatus() {

  }
  const a = useChangeTicketStatus(ticketId);
  return (
    <p className="text-sm text-muted-foreground" data-ticket-id={ticketId}>
      <NativeSelect value={value} onChange={(e) => setValue(e.target.value)}>
        <option value="OPEN">Відкрите</option>
        <option value="IN_PROGRESS">В роботі</option>
        <option value="RESOLVED">Вирішене</option>
        <option value="CLOSED">Закрите</option>
      </NativeSelect>
    </p>
  );
}
