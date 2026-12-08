import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTicket, ticketKeys } from "@/entities/ticket";

export function useCreateTicket() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createTicket,
    // New ticket must show up in every ticket list
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ticketKeys.all }),
  });
}
