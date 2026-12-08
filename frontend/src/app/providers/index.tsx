import type { ReactNode } from "react";
import { QueryProvider } from "./QueryProvider";

// All app-wide providers in one place; add new ones here (theme, toasts, ...)
export function Providers({ children }: { children: ReactNode }) {
  return <QueryProvider>{children}</QueryProvider>;
}
