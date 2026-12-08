"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { getHomeRoute, useMeQuery, type Role } from "@/entities/user";
import { routes } from "@/shared/config";
import { PageLoader } from "@/shared/ui";

type Props = {
  children: ReactNode;
  role?: Role; // if set, only users with this role may see the content
};

// Client-side guard: redirects guests to /login and users with the wrong role home.
// The real protection is on the backend; this only keeps the UI consistent.
export function RequireAuth({ children, role }: Props) {
  const { data: user, isPending } = useMeQuery();
  const router = useRouter();

  const allowed = !!user && (!role || user.role === role);

  useEffect(() => {
    if (isPending) return;
    if (!user) router.replace(routes.login);
    else if (role && user.role !== role) router.replace(getHomeRoute(user.role));
  }, [isPending, user, role, router]);

  if (!allowed) return <PageLoader />;
  return children;
}
