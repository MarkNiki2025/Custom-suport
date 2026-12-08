"use client";

import { MessageBubble, useMessagesQuery } from "@/entities/message";
import { useMeQuery } from "@/entities/user";
import { SendMessageForm } from "@/features/send-message";
import { PageLoader } from "@/shared/ui";

// Conversation of one ticket: messages (oldest first) + form to reply
export function TicketChat({ ticketId }: { ticketId: string }) {
  const { data: me } = useMeQuery();
  const { data: messages, isPending, error } = useMessagesQuery(ticketId);

  return (
    <section className="flex flex-col gap-4">
      <h2 className="text-lg font-semibold">Повідомлення</h2>

      {isPending ? <PageLoader /> : null}
      {error ? <p className="text-sm text-destructive">{error.message}</p> : null}
      {messages?.length === 0 ? (
        <p className="text-sm text-muted-foreground">Повідомлень ще немає</p>
      ) : null}

      <div className="flex flex-col gap-2">
        {messages?.map((message) => (
          <MessageBubble
            key={message.id}
            message={message}
            isOwn={message.authorId === me?.id}
          />
        ))}
      </div>

      <SendMessageForm ticketId={ticketId} />
    </section>
  );
}
