// src/infrastructure/database/prisma/prisma-organ.repository.ts

import { Organ } from '@/domain/entities/organ.entity';
import { IOrganRepository } from '@/domain/repositories/organ.repository';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma.service';

@Injectable()
export class PrismaOrganRepository implements IOrganRepository {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    name: string;
    url: string;
    integrationType: 'API' | 'SCRAPING';
    certificate: string;
    type: string;
    robot: boolean;
    city?: string;
    state?: string;
  }): Promise<Organ> {
    const createdOrgan = await this.prisma.organ.create({
      data: {
        name: data.name,
        url: data.url,
        integrationType: data.integrationType,
        certificate: data.certificate,
        type: data.type,
        robot: data.robot,
        city: data.city ?? null,
        state: data.state ?? null,
      },
    });

    return Organ.create(
      createdOrgan.id,
      createdOrgan.name,
      createdOrgan.url ?? '',
      createdOrgan.integrationType as 'API' | 'SCRAPING',
      createdOrgan.created_at,
      createdOrgan.updated_at,
      createdOrgan.city ?? undefined,
      createdOrgan.state ?? undefined,
      createdOrgan.certificate,
      createdOrgan.type,
      createdOrgan.robot,
    );
  }

  async findMany(query: {
    name?: string;
    state?: string;
    city?: string;
  }): Promise<Organ[]> {
    const organs = await this.prisma.organ.findMany({
      where: {
        name: query.name
          ? { contains: query.name, mode: 'insensitive' }
          : undefined,
        state: query.state ?? undefined,
        city: query.city ?? undefined,
      },
    });

    return organs.map((o) =>
      Organ.create(
        o.id,
        o.name,
        o.url ?? '',
        o.integrationType as 'API' | 'SCRAPING',
        o.created_at,
        o.updated_at,
        o.city ?? undefined,
        o.state ?? undefined,
        o.certificate,
        o.type,
        o.robot,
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
      organ.url ?? '',
      organ.integrationType as 'API' | 'SCRAPING',
      organ.created_at,
      organ.updated_at,
      organ.city ?? undefined,
      organ.state ?? undefined,
      organ.certificate,
      organ.type,
      organ.robot,
    );
  }
}
