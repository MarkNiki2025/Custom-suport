import { routes } from "@/constants";
import type { Role } from "../model/types";

// Where a user lands after login. Both roles share the tickets page:
// the backend returns own tickets to a customer and all tickets to SUPPORT
export function getHomeRoute(_role: Role): string {
  return routes.tickets;
}
