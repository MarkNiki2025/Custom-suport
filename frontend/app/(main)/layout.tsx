import type { ReactNode } from "react";
import { RequireAuth } from "@/features/auth";
import { Header } from "@/widgets/header";

// Layout for pages that need a logged-in user: header + content
export default function MainLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <Header />
      <main className="mx-auto w-full max-w-5xl p-4">{children}</main>
    </RequireAuth>
  );
}
