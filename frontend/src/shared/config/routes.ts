// All app URLs in one place, so links never go out of sync with the routing folder
export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  tickets: "/tickets",
  newTicket: "/tickets/new",
  ticket: (id: string) => `/tickets/${id}`,
  dashboard: "/dashboard",
} as const;
