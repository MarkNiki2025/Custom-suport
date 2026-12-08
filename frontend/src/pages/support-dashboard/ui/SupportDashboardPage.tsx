import { RequireAuth } from "@/features/auth";
import { TicketList } from "@/widgets/ticket-list";

// SUPPORT only (RequireAuth redirects other roles)
// TODO: counters by status, filters by status/category (pass them to TicketList)
export function SupportDashboardPage() {
  return (
    <RequireAuth role="SUPPORT">
      <div className="flex flex-col gap-4">
        <h1 className="text-2xl font-semibold">Dashboard підтримки</h1>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">Відкриті звернення</h2>
          <TicketList filters={{ status: "OPEN" }} />
        </section>
        <section className="flex flex-col gap-2">
          <h2 className="text-lg font-semibold">В роботі</h2>
          <TicketList filters={{ status: "IN_PROGRESS" }} />
        </section>
      </div>
    </RequireAuth>
  );
}
