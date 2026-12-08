"use client";

import { useParams } from "next/navigation";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  PageLoader,
  TicketStatusBadge,
} from "@/components";
import { POLL_INTERVAL_MS } from "@/constants";
import { TICKET_CATEGORY_LABELS, useTicketQuery } from "@/entities/ticket";
import { useMeQuery } from "@/entities/user";
import { ApiError } from "@/shared/api";
import { formatDateTime } from "@/shared/lib";
import { TicketChat } from "@/widgets/ticket-chat";
import { TicketStatusSelect } from "./TicketStatusSelect";

export function TicketDetailsPage() {
  // useParams() is typed as nullable in this Next.js version, so fall back to ""
  const id = useParams<{ id: string }>()?.id ?? "";
  const { data: me } = useMeQuery();
  // Poll so the customer sees status changes made by support without reloading
  const { data: ticket, isPending, error } = useTicketQuery(id, {
    refetchInterval: POLL_INTERVAL_MS,
    enabled: id !== "", // don't request /tickets/ without an id
  });

  if (isPending) return <PageLoader />;
  // No data: 404 from the backend (ticket doesn't exist or belongs to someone else).
  // A failed background poll keeps showing the last loaded ticket
  if (!ticket) {
    const notFound = !error || (error instanceof ApiError && error.status === 404);
    return (
      <p className="text-sm text-destructive">
        {notFound ? "Звернення не знайдено" : "Не вдалося завантажити звернення"}
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2 text-xl">
            {ticket.title}
            <TicketStatusBadge status={ticket.status} />
          </CardTitle>
          <CardDescription>
            {TICKET_CATEGORY_LABELS[ticket.category]} · {ticket.author.name} ·{" "}
            {formatDateTime(ticket.createdAt)}
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <p className="whitespace-pre-wrap">{ticket.description}</p>
          {me?.role === "SUPPORT" ? (
            <TicketStatusSelect ticketId={ticket.id} status={ticket.status} />
          ) : null}
        </CardContent>
      </Card>

      <TicketChat ticketId={ticket.id} isClosed={ticket.status === "CLOSED"} />
    </div>
  );
}
