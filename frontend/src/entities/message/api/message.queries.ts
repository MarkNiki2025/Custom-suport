import { useQuery } from "@tanstack/react-query";
import { getMessages } from "./message.api";

export const messageKeys = {
  all: ["messages"] as const,
  list: (ticketId: string) => [...messageKeys.all, ticketId] as const,
};

type Options = {
  refetchInterval?: number | false; // set to poll for new messages
};

export function useMessagesQuery(ticketId: string, options: Options = {}) {
  return useQuery({
    queryKey: messageKeys.list(ticketId),
    queryFn: () => getMessages(ticketId),
    ...options,
  });
}
