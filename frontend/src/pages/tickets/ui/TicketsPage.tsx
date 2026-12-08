import Link from "next/link";
import { routes } from "@/shared/config";
import { buttonVariants } from "@/shared/ui";
import { TicketList } from "@/widgets/ticket-list";

export function TicketsPage() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Мої звернення</h1>
        <Link href={routes.newTicket} className={buttonVariants()}>
          Нове звернення
        </Link>
      </div>
      <TicketList />
    </div>
  );
}
