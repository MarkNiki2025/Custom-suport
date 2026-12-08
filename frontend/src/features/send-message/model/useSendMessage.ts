import { useMutation, useQueryClient } from "@tanstack/react-query";
import { messageKeys, sendMessage, type CreateMessageDto } from "@/entities/message";
import { ticketKeys } from "@/entities/ticket";

export function useSendMessage(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateMessageDto) => sendMessage(ticketId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: messageKeys.list(ticketId) });
      // The backend bumps ticket.updatedAt, so lists change order
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
}
