"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { getHomeRoute, useMeQuery } from "@/entities/user";
import { PageLoader } from "@/components";

// For guest-only pages (login, register): logged-in users are sent to their home page
export function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { data: user, isPending } = useMeQuery();
  const router = useRouter();

  useEffect(() => {
    if (user) router.replace(getHomeRoute(user.role));
  }, [user, router]);

  if (isPending || user) return <PageLoader />;
  return children;
}
