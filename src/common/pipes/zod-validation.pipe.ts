// src/common/pipes/zod-validation.pipe.ts
import {
  ArgumentMetadata,
  BadRequestException,
  Injectable,
} from '@nestjs/common';
import { ZodError } from 'zod';

@Injectable()
export class ZodValidationPipe {
  transform(value: any, metadata: ArgumentMetadata) {
    const { metatype } = metadata;
    if (metatype && metatype.prototype) {
      try {
        const schema = Reflect.getMetadata('zod-schema', metatype);
        schema.parse(value); // Valida usando o Zod
        return value;
      } catch (error) {
        if (error instanceof ZodError) {
          throw new BadRequestException(error.errors); // Retorna os erros de validação
        }
        throw error;
      }
    }
    return value;
  }
}
