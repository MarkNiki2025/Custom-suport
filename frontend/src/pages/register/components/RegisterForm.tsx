"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { Button, Field, FieldError, FieldGroup, FieldLabel, Input } from "@/components";
import { routes } from "@/constants";
import { registerSchema, useRegister } from "@/features/auth";
import { ApiError } from "@/shared/api";

// Backend messages are in English; show a Ukrainian text for known cases
function getRegisterErrorMessage(error: Error): string {
  if (error instanceof ApiError && error.status === 409) {
    return "Користувач з таким email вже існує";
  }
  return "Не вдалося зареєструватися. Спробуйте ще раз";
}

export function RegisterForm() {
  const register = useRegister();

  const form = useForm({
    defaultValues: { name: "", email: "", password: "" },
    validators: { onSubmit: registerSchema },
    onSubmit: async ({ value }) => {
      try {
        await register.mutateAsync(value);
      } catch {
        // Error is shown below the form via register.error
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
          name="name"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Ім'я</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="text"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="Mark"
                  autoComplete="name"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="email"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Email</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="email"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  placeholder="you@example.com"
                  autoComplete="email"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        <form.Field
          name="password"
          children={(field) => {
            const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
            return (
              <Field data-invalid={isInvalid}>
                <FieldLabel htmlFor={field.name}>Пароль</FieldLabel>
                <Input
                  id={field.name}
                  name={field.name}
                  type="password"
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(e) => field.handleChange(e.target.value)}
                  aria-invalid={isInvalid}
                  autoComplete="new-password"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        {register.error && (
          <p className="text-sm text-destructive">{getRegisterErrorMessage(register.error)}</p>
        )}

        <Button type="submit" disabled={register.isPending}>
          {register.isPending ? "Реєстрація…" : "Зареєструватися"}
        </Button>
        
        <div className="flex justify-center gap-1 text-sm">
          <span className="text-muted-foreground">Вже є акаунт?</span>
          <Link href={routes.login} className="underline">
            Увійти
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
