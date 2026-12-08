import { BadRequestException, PipeTransform } from '@nestjs/common';
import { z, type ZodType } from 'zod';

// Validates and transforms incoming data with a Zod schema.
// Usage: @Body(new ZodValidationPipe(schema)) dto: Dto
export class ZodValidationPipe<T extends ZodType> implements PipeTransform {
  constructor(private readonly schema: T) {}

  transform(value: unknown): z.output<T> {
    const result = this.schema.safeParse(value);
    if (!result.success) {
      const { formErrors, fieldErrors } = z.flattenError(result.error);
      throw new BadRequestException({
        message: 'Validation failed',
        // formErrors: problems with the body as a whole (e.g. body is missing or not JSON)
        formErrors,
        // fieldErrors: problems with specific fields (e.g. email, password)
        errors: fieldErrors,
      });
    }
    return result.data;
  }
}
