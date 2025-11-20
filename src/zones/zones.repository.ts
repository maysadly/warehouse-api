import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type PrismaContext = Prisma.TransactionClient | PrismaService;

@Injectable()
export class ZonesRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient): PrismaContext {
    return tx ?? this.prisma;
  }

  findAll() {
    return this.prisma.zone.findMany({
      include: { containers: true },
      orderBy: { name: 'asc' },
    });
  }

  findById(id: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).zone.findUnique({
      where: { id },
      include: { containers: true },
    });
  }

  findByName(name: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).zone.findUnique({
      where: { name },
      include: { containers: true },
    });
  }

  create(data: Prisma.ZoneCreateInput, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).zone.create({
      data,
      include: { containers: true },
    });
  }

  update(
    id: string,
    data: Prisma.ZoneUpdateInput,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).zone.update({
      where: { id },
      data,
      include: { containers: true },
    });
  }

  adjustLoad(id: string, delta: number, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).zone.update({
      where: { id },
      data: { currentLoad: { increment: delta } },
      include: { containers: true },
    });
  }
}
