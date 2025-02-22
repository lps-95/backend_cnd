/* eslint-disable @typescript-eslint/no-unsafe-return */
import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { TypeOf, ZodSchema } from 'zod';

@Injectable()
export class ZodValidationPipe<T extends ZodSchema<any>>
  implements PipeTransform
{
  constructor(private schema: T) {}

  transform(value: unknown): TypeOf<T> {
    const result = this.schema.safeParse(value);

    if (!result.success) {
      throw new BadRequestException(
        result.error.errors.map(
          (err) => `${err.path.join('.')} - ${err.message}`,
        ),
      );
    }

    return result.data as TypeOf<T>; // ✅ Retorno agora é garantido como seguro
  }
}
