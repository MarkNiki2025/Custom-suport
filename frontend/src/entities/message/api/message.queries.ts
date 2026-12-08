import { useQuery } from "@tanstack/react-query";
import { getMessages } from "./message.api";

export const messageKeys = {
  all: ["messages"] as const,
  list: (ticketId: string) => [...messageKeys.all, ticketId] as const,
};

export function useMessagesQuery(ticketId: string) {
  return useQuery({
    queryKey: messageKeys.list(ticketId),
    queryFn: () => getMessages(ticketId),
  });
}
