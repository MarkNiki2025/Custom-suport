import type { ReactNode } from "react";
import { RedirectIfAuthenticated } from "./_components/RedirectIfAuthenticated";

// Layout for guest pages (login, register): centered card, logged-in users are redirected away
export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <RedirectIfAuthenticated>
      <main className="flex min-h-screen items-center justify-center p-4">
        <div className="w-full max-w-sm">{children}</div>
      </main>
    </RedirectIfAuthenticated>
  );
}
