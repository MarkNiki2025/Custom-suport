"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { buttonVariants, PageLoader } from "@/components";
import { POLL_INTERVAL_MS, routes } from "@/constants";
import { useTicketsQuery, type TicketStatus } from "@/entities/ticket";
import { useMeQuery } from "@/entities/user";
import { cn, useDebouncedValue } from "@/shared/lib";
import { SEARCH_DEBOUNCE_MS } from "../constants";
import { TicketsFilters } from "./TicketsFilters";
import { TicketsTable } from "./TicketsTable";

// One page for both roles: the backend returns own tickets to a customer and all tickets to SUPPORT
export function TicketsPage() {
  const { data: me } = useMeQuery();
  const isCustomer = me?.role === "USER";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TicketStatus | "">("");

  // The API is called only when the user stops typing
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const hasFilters = debouncedSearch !== "" || status !== "";

  const { data: tickets, isPending, isPlaceholderData, error } = useTicketsQuery(
    {
      search: debouncedSearch || undefined,
      status: status || undefined,
    },
    // SUPPORT gets new tickets and status changes without reloading the page
    { refetchInterval: isCustomer ? false : POLL_INTERVAL_MS },
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h1 className="text-2xl font-semibold">Звернення</h1>
        {/* Only customers create tickets (backend returns 403 for SUPPORT) */}
        {isCustomer ? (
          <Link href={routes.newTicket} className={buttonVariants()}>
            <PlusIcon data-icon="inline-start" />
            Нове звернення
          </Link>
        ) : null}
      </div>

      <TicketsFilters
        search={search}
        status={status}
        onSearchChange={setSearch}
        onStatusChange={setStatus}
      />

      {isPending ? <PageLoader /> : null}

      {error && !tickets ? (
        <p className="text-sm text-destructive">Не вдалося завантажити звернення</p>
      ) : null}

      {tickets?.length === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters
            ? "За цими фільтрами нічого не знайдено"
            : isCustomer
              ? "У вас ще немає звернень"
              : "Звернень поки немає"}
        </p>
      ) : null}

      {tickets && tickets.length > 0 ? (
        // Dim the old results only while NEW filters are loading (not on background polling)
        <div className={cn("transition-opacity", isPlaceholderData && "opacity-60")}>
          <TicketsTable tickets={tickets} showAuthor={!isCustomer} />
        </div>
      ) : null}
    </div>
  );
}
