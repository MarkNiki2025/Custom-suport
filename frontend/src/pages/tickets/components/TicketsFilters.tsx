"use client";

import { SearchIcon } from "lucide-react";
import { Input, NativeSelect } from "@/components";
import { TICKET_STATUSES, TICKET_STATUS_LABELS, type TicketStatus } from "@/entities/ticket";

type Props = {
  search: string;
  status: TicketStatus | "";
  onSearchChange: (value: string) => void;
  onStatusChange: (value: TicketStatus | "") => void;
};

// Search by title + status filter for the tickets page
export function TicketsFilters({ search, status, onSearchChange, onStatusChange }: Props) {
  return (
    <div className="flex flex-col gap-2 sm:flex-row">
      <div className="relative flex-1">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Пошук за назвою"
          placeholder="Пошук за назвою"
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="pl-8"
        />
      </div>

      <div className="sm:w-48">
        <NativeSelect
          aria-label="Фільтр за статусом"
          value={status}
          onChange={(e) => onStatusChange(e.target.value as TicketStatus | "")}
        >
          <option value="">Статус: усі</option>
          {TICKET_STATUSES.map((s) => (
            <option key={s} value={s}>
              {TICKET_STATUS_LABELS[s]}
            </option>
          ))}
        </NativeSelect>
      </div>
    </div>
  );
}
