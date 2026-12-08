import Link from "next/link";
import { TicketStatusBadge } from "@/components";
import { routes } from "@/constants";
import { TICKET_CATEGORY_LABELS, type Ticket } from "@/entities/ticket";
import { formatDateTime } from "@/shared/lib";

type Props = {
  tickets: Ticket[];
  showAuthor: boolean; // SUPPORT sees everyone's tickets; a customer sees only own ones
};

// Tickets as a table: title (link), author, category, status, last update
export function TicketsTable({ tickets, showAuthor }: Props) {
  return (
    <div className="overflow-x-auto rounded-xl ring-1 ring-foreground/10">
      <table className="w-full text-left text-sm">
        <thead className="bg-muted/50 text-muted-foreground">
          <tr>
            <th className="px-3 py-2 font-medium">Назва</th>
            {showAuthor ? <th className="px-3 py-2 font-medium">Автор</th> : null}
            <th className="px-3 py-2 font-medium">Категорія</th>
            <th className="px-3 py-2 font-medium">Статус</th>
            <th className="px-3 py-2 font-medium">Оновлено</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket.id} className="border-t transition-colors hover:bg-muted/50">
              <td className="max-w-xs px-3 py-2">
                <Link
                  href={routes.ticket(ticket.id)}
                  className="block truncate font-medium hover:underline"
                >
                  {ticket.title}
                </Link>
              </td>
              {showAuthor ? <td className="px-3 py-2">{ticket.author.name}</td> : null}
              <td className="px-3 py-2">{TICKET_CATEGORY_LABELS[ticket.category]}</td>
              <td className="px-3 py-2">
                <TicketStatusBadge status={ticket.status} />
              </td>
              <td className="px-3 py-2 whitespace-nowrap text-muted-foreground">
                {formatDateTime(ticket.updatedAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
