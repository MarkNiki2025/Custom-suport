import { useMutation, useQueryClient } from "@tanstack/react-query";
import { ticketKeys, updateTicketStatus, type TicketStatus } from "@/entities/ticket";

// SUPPORT only: the backend returns 403 for regular users
export function useChangeTicketStatus(ticketId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (status: TicketStatus) => updateTicketStatus(ticketId, { status }),
    onSuccess: (ticket) => {
      queryClient.setQueryData(ticketKeys.detail(ticketId), ticket);
      queryClient.invalidateQueries({ queryKey: ticketKeys.all });
    },
  });
}
