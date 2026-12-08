import { describe, expect, it } from "vitest";
import { createTicketSchema } from "./schemas";

const valid = {
  title: "Не проходить оплата",
  description: "Після оплати бачу помилку.",
  category: "BILLING",
};

describe("createTicketSchema", () => {
  it("accepts a valid ticket and trims text", () => {
    const result = createTicketSchema.parse({ ...valid, title: "  Не проходить оплата  " });
    expect(result.title).toBe("Не проходить оплата");
  });

  it("rejects a title shorter than 3 characters", () => {
    expect(createTicketSchema.safeParse({ ...valid, title: "ab" }).success).toBe(false);
  });

  it("rejects an empty description", () => {
    expect(createTicketSchema.safeParse({ ...valid, description: "   " }).success).toBe(false);
  });

  it("requires one of the allowed categories", () => {
    expect(createTicketSchema.safeParse({ ...valid, category: "" }).success).toBe(false);
    expect(createTicketSchema.safeParse({ ...valid, category: "GENERAL" }).success).toBe(false);
  });
});
