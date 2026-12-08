import { ApiBody } from '@nestjs/swagger';
import { z, type ZodType } from 'zod';

// Builds the Swagger request body from the same Zod schema used for validation,
// so the docs never drift from the real rules
export function ApiZodBody(schema: ZodType) {
  const { $schema: _, ...jsonSchema } = z.toJSONSchema(schema, {
    io: 'input',
    unrepresentable: 'any',
  });
  // Zod's JSON Schema type and Swagger's SchemaObject differ slightly, so cast once here
  return ApiBody({ schema: jsonSchema as never });
}
