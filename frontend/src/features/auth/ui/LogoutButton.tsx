"use client";

import { useRouter } from "next/navigation";
import { routes } from "@/shared/config";
import { Button } from "@/shared/ui";
import { useLogout } from "../model/hooks";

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
