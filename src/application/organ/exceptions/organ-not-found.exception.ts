import { NotFoundException } from '@nestjs/common';

export class OrganNotFoundException extends NotFoundException {
  constructor(id: string) {
    super(`Organ with ID "${id}" was not found.`);
  }
}

