"use client";

import { useForm } from "@tanstack/react-form";
import { useRouter } from "next/navigation";
import {
  createTicketSchema,
  TICKET_CATEGORIES,
  TICKET_CATEGORY_LABELS,
  type TicketCategory,
} from "@/entities/ticket";
import {
  Button,
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  Input,
  NativeSelect,
  Textarea,
} from "@/components";
import { routes } from "@/constants";
import { useCreateTicket } from "@/features/create-ticket";
import { DESCRIPTION_MAX } from "../constants";

export function CreateTicketForm() {
  const router = useRouter();
  const createTicket = useCreateTicket();

  const form = useForm({
    // "" = nothing chosen yet; Zod rejects it with "Оберіть категорію"
    defaultValues: {
      title: "",
      description: "",
      category: "" as TicketCategory | "",
    },
    validators: { onSubmit: createTicketSchema },
    onSubmit: async ({ value }) => {
      try {
        // Values are already valid here; parse() gives them the exact API type
        const ticket = await createTicket.mutateAsync(createTicketSchema.parse(value));
        router.push(routes.ticket(ticket.id));
      } catch {
        // Error is shown below the form via createTicket.error
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <FieldGroup>
        <form.Field
          name="title"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Назва</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Не можу увійти в акаунт"
                  autoComplete="off"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="category"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Категорія</FieldLabel>
                <NativeSelect
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value as TicketCategory)}
                  aria-invalid={isInvalid}
                >
                  <option value="" disabled>
                    Оберіть категорію
                  </option>
                  {TICKET_CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {TICKET_CATEGORY_LABELS[category]}
                    </option>
                  ))}
                </NativeSelect>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="description"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Опис</FieldLabel>
                <Textarea
                  id={field.name}
                  name={field.name}
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Що сталося, які кроки ви робили, що очікували побачити"
                  rows={6}
                  maxLength={DESCRIPTION_MAX}
                  className="min-h-32"
                />
                <FieldDescription className="flex justify-between gap-2">
                  <span>Чим детальніше, тим швидше ми допоможемо</span>
                  <span className="tabular-nums">
                    {field.state.value.length}/{DESCRIPTION_MAX}
                  </span>
                </FieldDescription>
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        {createTicket.error && (
          <p className="text-sm text-destructive">
            Не вдалося створити звернення. Спробуйте ще раз
          </p>
        )}

        <div className="flex justify-end gap-2">
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Скасувати
          </Button>
          <Button type="submit" disabled={createTicket.isPending}>
            {createTicket.isPending ? "Створення…" : "Створити звернення"}
          </Button>
        </div>
      </FieldGroup>
    </form>
  );
}
