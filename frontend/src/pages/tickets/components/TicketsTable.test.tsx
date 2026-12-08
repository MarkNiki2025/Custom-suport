import { cleanup, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Ticket } from "@/entities/ticket";
import { TicketsTable } from "./TicketsTable";

// Plain <a> instead of the Next.js router link, so the table renders outside Next.js
vi.mock("next/link", () => ({
  default: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
}));

const ticket: Ticket = {
  id: "ticket-1",
  title: "Не проходить оплата",
  description: "Після оплати бачу помилку.",
  category: "BILLING",
  status: "OPEN",
  authorId: "customer-1",
  createdAt: "2026-12-08T09:00:00.000Z",
  updatedAt: "2026-12-08T10:00:00.000Z",
  author: { id: "customer-1", name: "Олена", role: "USER" },
};

afterEach(() => {
  cleanup();
});

describe("TicketsTable", () => {
  it("shows title, category and status; the title links to the ticket page", () => {
    render(<TicketsTable tickets={[ticket]} showAuthor={false} />);

    const link = screen.getByRole("link", { name: "Не проходить оплата" });
    expect(link.getAttribute("href")).toBe("/tickets/ticket-1");
    expect(screen.getByText("Оплата")).toBeTruthy();
    expect(screen.getByText("Відкрите")).toBeTruthy();
  });

  it("shows the author column only for SUPPORT", () => {
    const { rerender } = render(<TicketsTable tickets={[ticket]} showAuthor={false} />);
    expect(screen.queryByText("Автор")).toBeNull();
    expect(screen.queryByText("Олена")).toBeNull();

    rerender(<TicketsTable tickets={[ticket]} showAuthor />);
    expect(screen.getByText("Автор")).toBeTruthy();
    expect(screen.getByText("Олена")).toBeTruthy();
  });
});
