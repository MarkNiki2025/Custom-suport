"use client";

import Link from "next/link";
import { LogoutButton } from "@/features/auth";
import { useMeQuery } from "@/entities/user";
import { routes } from "@/shared/config";

export function Header() {
  const { data: user } = useMeQuery();

  return (
    <header className="border-b">
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 p-4">
        <nav className="flex items-center gap-4 text-sm">
          <Link href={routes.tickets} className="font-semibold">
            Support
          </Link>
          <Link href={routes.tickets}>Звернення</Link>
          {/* Only customers can create tickets (backend returns 403 for SUPPORT) */}
          {user?.role === "USER" ? <Link href={routes.newTicket}>Нове звернення</Link> : null}
          {user?.role === "SUPPORT" ? <Link href={routes.dashboard}>Dashboard</Link> : null}
        </nav>
        {user ? (
          <div className="flex items-center gap-3 text-sm">
            <span className="text-muted-foreground">
              {user.name}
              {user.role === "SUPPORT" ? " (підтримка)" : null}
            </span>
            <LogoutButton />
          </div>
        ) : null}
      </div>
    </header>
  );
}
