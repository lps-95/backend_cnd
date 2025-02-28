// src/infrastructure/services/organ.service.ts
import { Organ } from '@/domain/entities/organ.entity'; // Import necessário
import { PrismaService } from '@/infrastructure/database/prisma.service';
import { Injectable } from '@nestjs/common';

@Injectable()
export class OrganService {
  constructor(private readonly prisma: PrismaService) {}

  async search(query: {
    name?: string;
    state?: string;
    city?: string;
  }): Promise<Organ[]> {
    const organs = await this.prisma.organ.findMany({
      where: {
        name: query.name
          ? { contains: query.name, mode: 'insensitive' }
          : undefined,
        state: query.state
          ? { contains: query.state, mode: 'insensitive' }
          : undefined,
        city: query.city
          ? { contains: query.city, mode: 'insensitive' }
          : undefined,
      },
    });

    return organs.map((o) =>
      Organ.create(
        o.id,
        o.name,
        o.url,
        o.integrationType as 'API' | 'SCRAPING',
        o.created_at,
        o.updated_at,
        o.state || undefined, // Garantir que 'null' seja tratado como 'undefined'
        o.city || undefined, // Garantir que 'null' seja tratado como 'undefined'
      ),
    );
  }
}
