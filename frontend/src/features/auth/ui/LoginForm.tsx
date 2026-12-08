"use client";

import { useForm } from "@tanstack/react-form";
import Link from "next/link";
import { ApiError } from "@/shared/api";
import { routes } from "@/shared/config";
import { Button, Field, FieldError, FieldGroup, FieldLabel, Input } from "@/shared/ui";
import { useLogin } from "../model/hooks";
import { loginSchema } from "../model/schemas";

function getLoginErrorMessage(error: Error): string {
  if (error instanceof ApiError && error.status === 401) {
    return "Неправильний email або пароль";
  }
  return "Не вдалося увійти. Спробуйте ще раз";
}

export function LoginForm() {
  const login = useLogin();

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: loginSchema },
    onSubmit: async ({ value }) => {
      try {
        await login.mutateAsync(value);
      } catch {
        // Error is shown below the form via login.error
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
                  autoComplete="current-password"
                />
                {isInvalid && <FieldError errors={field.state.meta.errors} />}
              </Field>
            );
          }}
        />

        {login.error && (
          <p className="text-sm text-destructive">{getLoginErrorMessage(login.error)}</p>
        )}

        <Button type="submit" disabled={login.isPending}>
          {login.isPending ? "Вхід…" : "Увійти"}
        </Button>

        <div className="flex justify-center gap-1 text-sm">
          <span className="text-muted-foreground">Немає акаунта?</span>
          <Link href={routes.register} className="underline">
            Зареєструватися
          </Link>
        </div>
      </FieldGroup>
    </form>
  );
}
