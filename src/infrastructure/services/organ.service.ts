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
        // Adicione outros filtros conforme necessário, ex.: state, city, se o seu schema tiver esses campos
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
      ),
    );
  }
}
