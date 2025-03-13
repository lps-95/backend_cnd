import { ConflictException } from '@nestjs/common';

export class OrganAlreadyExistsException extends ConflictException {
  constructor(name: string) {
    super(`Organ with name "${name}" already exists.`);
  }
}

