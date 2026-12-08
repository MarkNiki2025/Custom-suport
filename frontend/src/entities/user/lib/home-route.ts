import { routes } from "@/shared/config";
import type { Role } from "../model/types";

// Where a user lands after login: support goes to the dashboard
export function getHomeRoute(role: Role): string {
  return role === "SUPPORT" ? routes.dashboard : routes.tickets;
}
