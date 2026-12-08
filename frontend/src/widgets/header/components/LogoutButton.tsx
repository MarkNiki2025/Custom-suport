"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components";
import { routes } from "@/constants";
import { useLogout } from "@/features/auth";

export function LogoutButton() {
  const logout = useLogout();
  const router = useRouter();

  return (
    <Button
      variant="outline"
      size="sm"
      disabled={logout.isPending}
      onClick={() =>
        logout.mutate(undefined, { onSuccess: () => router.replace(routes.login) })
      }
    >
      Вийти
    </Button>
  );
}
