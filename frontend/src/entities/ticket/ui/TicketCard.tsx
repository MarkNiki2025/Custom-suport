import Link from "next/link";
import { routes } from "@/shared/config";
import { formatDateTime } from "@/shared/lib";
import { Card, CardDescription, CardHeader, CardTitle } from "@/shared/ui";
import { TICKET_CATEGORY_LABELS, type Ticket } from "../model/types";
import { TicketStatusBadge } from "./TicketStatusBadge";

// One ticket in a list; the whole card links to the ticket page
export function TicketCard({ ticket }: { ticket: Ticket }) {
  return (
    <Link href={routes.ticket(ticket.id)} className="block">
      <Card size="sm" className="transition-colors hover:bg-muted/50">
        <CardHeader>
          <CardTitle className="flex items-center justify-between gap-2">
            <span className="truncate">{ticket.title}</span>
            <TicketStatusBadge status={ticket.status} />
          </CardTitle>
          <CardDescription>
            {TICKET_CATEGORY_LABELS[ticket.category]} · {ticket.author.name} ·{" "}
            {formatDateTime(ticket.updatedAt)}
            {ticket._count ? ` · повідомлень: ${ticket._count.messages}` : null}
          </CardDescription>
        </CardHeader>
      </Card>
    </Link>
  );
}
