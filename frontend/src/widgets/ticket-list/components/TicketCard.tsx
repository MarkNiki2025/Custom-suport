import Link from "next/link";
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
  TicketStatusBadge,
} from "@/components";
import { routes } from "@/constants";
import { TICKET_CATEGORY_LABELS, type Ticket } from "@/entities/ticket";
import { formatDateTime } from "@/shared/lib";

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
