import { cn, formatDateTime } from "@/shared/lib";
import type { Message } from "@/entities/message";

type Props = {
  message: Message;
  isOwn: boolean; // own messages are aligned to the right
};

export function MessageBubble({ message, isOwn }: Props) {
  return (
    <div className={cn("flex", isOwn ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[75%] rounded-xl px-3 py-2 text-sm",
          isOwn ? "bg-primary text-primary-foreground" : "bg-muted",
        )}
      >
        <div className="mb-1 text-xs opacity-70">
          {message.author.name}
          {message.author.role === "SUPPORT" ? " (підтримка)" : null} ·{" "}
          {formatDateTime(message.createdAt)}
        </div>
        <p className="whitespace-pre-wrap">{message.body}</p>
      </div>
    </div>
  );
}
