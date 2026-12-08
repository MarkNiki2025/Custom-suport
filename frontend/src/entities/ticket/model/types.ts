import type { TICKET_CATEGORIES, TICKET_STATUSES } from "../constants";

// Union types are derived from the constant arrays, so they never go out of sync
export type TicketStatus = (typeof TICKET_STATUSES)[number];
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export type TicketAuthor = {
  id: string;
  name: string;
  role: "USER" | "SUPPORT";
};

export type Ticket = {
  id: string;
  title: string;
  description: string;
  category: TicketCategory;
  status: TicketStatus;
  authorId: string;
  createdAt: string;
  updatedAt: string;
  author: TicketAuthor;
  _count?: { messages: number }; // only in the list response
};

export type TicketFilters = {
  status?: TicketStatus;
  category?: TicketCategory;
  search?: string; // case-insensitive search by title
  page?: number; // 1-based
  limit?: number; // tickets per page
};

// One page of GET /tickets
export type PaginatedTickets = {
  items: Ticket[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};
