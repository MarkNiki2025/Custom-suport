import { http } from "@/shared/api";
import type { CreateMessageDto } from "../model/schemas";
import type { Message } from "../model/types";

export const getMessages = (ticketId: string) =>
  http<Message[]>(`/tickets/${ticketId}/messages`);

export const sendMessage = (ticketId: string, dto: CreateMessageDto) =>
  http<Message>(`/tickets/${ticketId}/messages`, {
    method: "POST",
    body: JSON.stringify(dto),
  });
