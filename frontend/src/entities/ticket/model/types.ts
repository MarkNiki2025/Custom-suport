export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_CATEGORIES = [
  "GENERAL",
  "TECHNICAL",
  "BILLING",
  "ACCOUNT",
  "OTHER",
] as const;
export type TicketCategory = (typeof TICKET_CATEGORIES)[number];

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Відкрите",
  IN_PROGRESS: "В роботі",
  RESOLVED: "Вирішене",
  CLOSED: "Закрите",
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  GENERAL: "Загальне",
  TECHNICAL: "Технічне",
  BILLING: "Оплата",
  ACCOUNT: "Акаунт",
  OTHER: "Інше",
};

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
  search?: string; // searches title and description
};
