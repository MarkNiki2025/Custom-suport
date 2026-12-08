"use client";

// TODO: build the message form
// - one textarea + "Надіслати" button
// - validate with createMessageSchema from @/entities/message
// - submit: useSendMessage(ticketId).mutate({ body }, { onSuccess: () => reset the field })
// - disable when the ticket is CLOSED (backend returns 400 anyway)
export function SendMessageForm({ ticketId }: { ticketId: string }) {
  return (
    <p className="text-sm text-muted-foreground" data-ticket-id={ticketId}>
      TODO: форма повідомлення
    </p>
  );
}
