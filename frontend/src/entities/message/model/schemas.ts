import { z } from "zod";

export const createMessageSchema = z.object({
  body: z.string().trim().min(1, "Повідомлення не може бути порожнім").max(5000),
});

export type CreateMessageDto = z.infer<typeof createMessageSchema>;
