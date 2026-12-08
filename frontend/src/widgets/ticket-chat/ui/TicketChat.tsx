"use client";

import { MessagesSquareIcon } from "lucide-react";
import { useEffect, useRef } from "react";
import { MessageBubble, useMessagesQuery } from "@/entities/message";
import { useMeQuery } from "@/entities/user";
import { SendMessageForm } from "@/features/send-message";
import { POLL_INTERVAL_MS } from "@/shared/config";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, PageLoader } from "@/shared/ui";

type Props = {
  ticketId: string;
  isClosed: boolean; // closed tickets are read-only
};

// How close to the bottom (px) still counts as "reading the latest messages"
const STICK_TO_BOTTOM_PX = 120;

// Conversation of one ticket: messages (oldest first) + reply form.
// New messages arrive by polling every POLL_INTERVAL_MS
export function TicketChat({ ticketId, isClosed }: Props) {
  const { data: me } = useMeQuery();
  const { data: messages, isPending, error } = useMessagesQuery(ticketId, {
    refetchInterval: POLL_INTERVAL_MS,
  });

  const listRef = useRef<HTMLDivElement>(null);
  const didInitialScroll = useRef(false);
  const lastMessage = messages?.at(-1);

  // Scroll to the newest message: always on first load and for own messages,
  // otherwise only if the user hasn't scrolled up to read older ones
  useEffect(() => {
    const list = listRef.current;
    if (!list || !lastMessage) return;

    const distanceFromBottom = list.scrollHeight - list.scrollTop - list.clientHeight;
    const shouldScroll =
      !didInitialScroll.current ||
      lastMessage.authorId === me?.id ||
      distanceFromBottom < STICK_TO_BOTTOM_PX;

    if (shouldScroll) {
      list.scrollTo({
        top: list.scrollHeight,
        behavior: didInitialScroll.current ? "smooth" : "instant",
      });
      didInitialScroll.current = true;
    }
  }, [lastMessage, me?.id]);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Переписка</CardTitle>
      </CardHeader>

      <CardContent>
        <div
          ref={listRef}
          className="flex max-h-[60vh] min-h-48 flex-col gap-3 overflow-y-auto pr-1"
          aria-live="polite"
        >
          {isPending ? <PageLoader /> : null}

          {/* Show the error only when there is nothing to display yet;
              a failed background poll keeps the last loaded messages */}
          {error && !messages ? (
            <p className="m-auto text-sm text-destructive">Не вдалося завантажити повідомлення</p>
          ) : null}

          {messages?.length === 0 ? (
            <div className="m-auto flex flex-col items-center gap-2 text-center text-sm text-muted-foreground">
              <MessagesSquareIcon className="size-8 opacity-50" />
              <p>Повідомлень ще немає</p>
              {!isClosed ? <p>Напишіть перше, і підтримка відповість тут</p> : null}
            </div>
          ) : null}

          {messages?.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              isOwn={message.authorId === me?.id}
            />
          ))}
        </div>
      </CardContent>

      <CardFooter className="flex-col items-stretch">
        {isClosed ? (
          <p className="text-center text-sm text-muted-foreground">
            Звернення закрите, нові повідомлення недоступні
          </p>
        ) : (
          <SendMessageForm ticketId={ticketId} />
        )}
      </CardFooter>
    </Card>
  );
}
