"use client";

import { PlusIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { buttonVariants, PageLoader } from "@/components";
import { POLL_INTERVAL_MS, routes } from "@/constants";
import { useTicketsQuery, type TicketStatus } from "@/entities/ticket";
import { useMeQuery } from "@/entities/user";
import { cn, useDebouncedValue } from "@/shared/lib";
import { PAGE_SIZE, SEARCH_DEBOUNCE_MS } from "../constants";
import { TicketsFilters } from "./TicketsFilters";
import { TicketsPagination } from "./TicketsPagination";
import { TicketsTable } from "./TicketsTable";

// One page for both roles: the backend returns own tickets to a customer and all tickets to SUPPORT
export function TicketsPage() {
  const { data: me } = useMeQuery();
  const isCustomer = me?.role === "USER";

  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<TicketStatus | "">("");
  const [page, setPage] = useState(1);

  // The API is called only when the user stops typing
  const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS);
  const hasFilters = debouncedSearch !== "" || status !== "";

  const { data, isPending, isPlaceholderData, error } = useTicketsQuery(
    {
      search: debouncedSearch || undefined,
      status: status || undefined,
      page,
      limit: PAGE_SIZE,
    },
    // SUPPORT gets new tickets and status changes without reloading the page
    { refetchInterval: isCustomer ? false : POLL_INTERVAL_MS },
  );
  const tickets = data?.items;
  const totalPages = data?.totalPages ?? 0;

  // If the current page disappeared (e.g. tickets were closed and filtered out), go to the last one
  useEffect(() => {
    if (totalPages > 0 && page > totalPages) setPage(totalPages);
  }, [page, totalPages]);

  // New filters always start from the first page
  const changeSearch = (value: string) => {
    setSearch(value);
    setPage(1);
  };
  const changeStatus = (value: TicketStatus | "") => {
    setStatus(value);
    setPage(1);
  };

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
        onSearchChange={changeSearch}
        onStatusChange={changeStatus}
      />

      {isPending ? <PageLoader /> : null}

      {error && !data ? (
        <p className="text-sm text-destructive">Не вдалося завантажити звернення</p>
      ) : null}

      {data?.total === 0 ? (
        <p className="py-8 text-center text-sm text-muted-foreground">
          {hasFilters
            ? "За цими фільтрами нічого не знайдено"
            : isCustomer
              ? "У вас ще немає звернень"
              : "Звернень поки немає"}
        </p>
      ) : null}

      {data && tickets && tickets.length > 0 ? (
        // Dim the old results only while NEW filters or page are loading (not on background polling)
        <div className={cn("flex flex-col gap-3 transition-opacity", isPlaceholderData && "opacity-60")}>
          <TicketsTable tickets={tickets} showAuthor={!isCustomer} />
          <TicketsPagination
            page={data.page}
            totalPages={data.totalPages}
            total={data.total}
            limit={data.limit}
            onPageChange={setPage}
          />
        </div>
      ) : null}
    </div>
  );
}
