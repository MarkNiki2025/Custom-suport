"use client";

import { useParams } from "next/navigation";
import {
  TICKET_CATEGORY_LABELS,
  TicketStatusBadge,
  useTicketQuery,
} from "@/entities/ticket";
import { useMeQuery } from "@/entities/user";
import { TicketStatusSelect } from "@/features/change-ticket-status";
import { formatDateTime } from "@/shared/lib";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, PageLoader } from "@/shared/ui";
import { TicketChat } from "@/widgets/ticket-chat";

export function TicketDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { data: me } = useMeQuery();
  const { data: ticket, isPending, error } = useTicketQuery(id);

  if (isPending) return <PageLoader />;
  // 404 from the backend: ticket doesn't exist or belongs to someone else
  if (error) return <p className="text-sm text-destructive">{error.message}</p>;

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

      <TicketChat ticketId={ticket.id} />
    </div>
  );
}
