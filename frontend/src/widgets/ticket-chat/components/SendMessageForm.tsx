"use client";

import { useForm } from "@tanstack/react-form";
import { SendHorizontalIcon } from "lucide-react";
import { Button, Field, FieldError, Textarea } from "@/components";
import { createMessageSchema } from "@/entities/message";
import { useSendMessage } from "@/features/send-message";
import { ApiError } from "@/shared/api";

type Props = {
  ticketId: string;
  disabled?: boolean; // e.g. the ticket is closed
};

function getSendErrorMessage(error: Error): string {
  // Backend returns 400 when the ticket was closed in the meantime
  if (error instanceof ApiError && error.status === 400) {
    return "Звернення закрите, надіслати повідомлення не можна";
  }
  return "Не вдалося надіслати. Спробуйте ще раз";
}

export function SendMessageForm({ ticketId, disabled = false }: Props) {
  const sendMessage = useSendMessage(ticketId);

  const form = useForm({
    defaultValues: { body: "" },
    validators: { onSubmit: createMessageSchema },
    onSubmit: async ({ value, formApi }) => {
      try {
        await sendMessage.mutateAsync(value);
        formApi.reset(); // clear the field after a successful send
      } catch {
        // Error is shown below the field via sendMessage.error
      }
    },
  });

  return (
    <form
      className="flex flex-col gap-2"
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field
        name="body"
        children={(field) => {
          const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
          return (
            <Field data-invalid={isInvalid}>
              <div className="flex items-end gap-2">
                <Textarea
                  id={field.name}
                  name={field.name}
                  aria-label="Повідомлення"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onKeyDown={(e) => {
                    // Enter sends, Shift+Enter adds a new line
                    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                      e.preventDefault();
                      form.handleSubmit();
                    }
                  }}
                  aria-invalid={isInvalid}
                  placeholder="Ваше повідомлення…"
                  disabled={disabled}
                  rows={1}
                  maxLength={5000}
                  className="max-h-40 min-h-9 resize-none"
                />
                {/* Send button is active only when there is some text */}
                <form.Subscribe selector={(state) => state.values.body.trim().length > 0}>
                  {(hasText) => (
                    <Button
                      type="submit"
                      size="lg"
                      disabled={disabled || !hasText || sendMessage.isPending}
                    >
                      <SendHorizontalIcon data-icon="inline-start" />
                      {sendMessage.isPending ? "Надсилання…" : "Надіслати"}
                    </Button>
                  )}
                </form.Subscribe>
              </div>
              {isInvalid && <FieldError errors={field.state.meta.errors} />}
            </Field>
          );
        }}
      />

      {sendMessage.error && (
        <p className="text-sm text-destructive">{getSendErrorMessage(sendMessage.error)}</p>
      )}
      {!disabled && (
        <p className="text-xs text-muted-foreground">
          Enter — надіслати, Shift + Enter — новий рядок
        </p>
      )}
    </form>
  );
}
