// src/infrastructure/database/prisma/prisma-organ.repository.ts
import { Organ } from '@/domain/entities/organ.entity';
import { IOrganRepository } from '@/domain/repositories/organ.repository';

import { Injectable } from '@nestjs/common';
import type { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaOrganRepository implements IOrganRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    url: string;
    integrationType: 'API' | 'SCRAPING';
  }): Promise<Organ> {
    const createdOrgan = await this.prisma.organ.create({
      data: {
        name: data.name,
        url: data.url,
        integrationType: data.integrationType,
      },
    });
    return Organ.create(
      createdOrgan.id,
      createdOrgan.name,
      createdOrgan.url,
      createdOrgan.integrationType as 'API' | 'SCRAPING',
      createdOrgan.created_at,
      createdOrgan.updated_at,
    );
  }

  async findMany(query: {
    name?: string;
    state?: string;
    city?: string;
  }): Promise<Organ[]> {
    const organs = await this.prisma.organ.findMany({
      where: {
        // Filter by name using case-insensitive partial match
        name: query.name
          ? { contains: query.name, mode: 'insensitive' }
          : undefined,
        // Additional filters for state or city can be added if your schema includes them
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

  async findById(id: string): Promise<Organ | null> {
    const organ = await this.prisma.organ.findUnique({
      where: { id },
    });
    if (!organ) return null;
    return Organ.create(
      organ.id,
      organ.name,
      organ.url,
      organ.integrationType as 'API' | 'SCRAPING',
      organ.created_at,
      organ.updated_at,
    );
  }
}
