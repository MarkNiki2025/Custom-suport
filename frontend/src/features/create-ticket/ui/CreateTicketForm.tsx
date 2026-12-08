"use client";

// TODO: build the create-ticket form
// - fields: title, description (textarea), category (select from TICKET_CATEGORIES + TICKET_CATEGORY_LABELS)
// - validate with createTicketSchema from @/entities/ticket
// - submit: useCreateTicket().mutate(values, { onSuccess: (ticket) => router.push(routes.ticket(ticket.id)) })
export function CreateTicketForm() {
  return <p className="text-sm text-muted-foreground">TODO: форма звернення</p>;
}
