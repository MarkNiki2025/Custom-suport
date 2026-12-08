import { z } from 'zod';

const email = z.string().trim().toLowerCase().pipe(z.email('Invalid email'));

export const registerSchema = z.object({
  email,
  // bcrypt only uses the first 72 bytes of a password
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72, 'Password must be at most 72 characters'),
  name: z.string().trim().min(1, 'Name is required').max(100),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Password is required'),
});

export type RegisterDto = z.infer<typeof registerSchema>;
export type LoginDto = z.infer<typeof loginSchema>;
