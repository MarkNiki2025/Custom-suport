"use client";

import { Label, NativeSelect } from "@/components";
import { TICKET_STATUSES, TICKET_STATUS_LABELS, type TicketStatus } from "@/entities/ticket";
import { useChangeTicketStatus } from "@/features/change-ticket-status";

type Props = {
  ticketId: string;
  status: TicketStatus; // current status from the server
};

// Rendered only for SUPPORT (checked in TicketDetailsPage; backend checks it too)
export function TicketStatusSelect({ ticketId, status }: Props) {
  const changeStatus = useChangeTicketStatus(ticketId);

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor="ticket-status">Статус</Label>
      <div className="w-48">
        <NativeSelect
          id="ticket-status"
          value={status}
          disabled={changeStatus.isPending}
          onChange={(e) => changeStatus.mutate(e.target.value as TicketStatus)}
        >
          {TICKET_STATUSES.map((s) => (
            <option key={s} value={s}>
              {TICKET_STATUS_LABELS[s]}
            </option>
          ))}
        </NativeSelect>
      </div>
      {changeStatus.error && (
        <p className="text-sm text-destructive">Не вдалося змінити статус</p>
      )}
    </div>
  );
}