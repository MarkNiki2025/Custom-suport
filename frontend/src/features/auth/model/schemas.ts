import { z } from "zod";

const email = z.string().trim().pipe(z.email("Некоректний email"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Введіть пароль"),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, "Введіть ім'я").max(100),
  email,
  password: z.string().min(8, "Мінімум 8 символів").max(72),
});

export type LoginDto = z.infer<typeof loginSchema>;
export type RegisterDto = z.infer<typeof registerSchema>;
