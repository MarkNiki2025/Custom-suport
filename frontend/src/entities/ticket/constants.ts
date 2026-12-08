import type { TicketCategory, TicketStatus } from "./model/types";

export const TICKET_STATUSES = ["OPEN", "IN_PROGRESS", "RESOLVED", "CLOSED"] as const;

export const TICKET_CATEGORIES = ["TECHNICAL", "BILLING", "OTHER"] as const;

export const TICKET_STATUS_LABELS: Record<TicketStatus, string> = {
  OPEN: "Відкрите",
  IN_PROGRESS: "В роботі",
  RESOLVED: "Вирішене",
  CLOSED: "Закрите",
};

export const TICKET_CATEGORY_LABELS: Record<TicketCategory, string> = {
  TECHNICAL: "Технічна проблема",
  BILLING: "Оплата",
  OTHER: "Інше",
};
