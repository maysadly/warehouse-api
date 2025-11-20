import { Injectable } from '@nestjs/common';
import { Prisma, ContainerStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

type PrismaContext = Prisma.TransactionClient | PrismaService;

@Injectable()
export class ContainersRepository {
  constructor(private readonly prisma: PrismaService) {}

  private getClient(tx?: Prisma.TransactionClient): PrismaContext {
    return tx ?? this.prisma;
  }

  findAll() {
    return this.prisma.container.findMany({
      include: { zone: true },
      orderBy: { arrivalTime: 'desc' },
    });
  }

  findById(id: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).container.findUnique({
      where: { id },
      include: { zone: true },
    });
  }

  findByNumber(number: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).container.findUnique({
      where: { number },
      include: { zone: true },
    });
  }

  create(data: Prisma.ContainerCreateInput, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).container.create({
      data,
      include: { zone: true },
    });
  }

  updateStatus(
    id: string,
    status: ContainerStatus,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).container.update({
      where: { id },
      data: { status },
      include: { zone: true },
    });
  }

  updateZone(id: string, zoneId: string | null, tx?: Prisma.TransactionClient) {
    const data: Prisma.ContainerUpdateInput = zoneId
      ? { zone: { connect: { id: zoneId } } }
      : { zone: { disconnect: true } };

    return this.getClient(tx).container.update({
      where: { id },
      data,
      include: { zone: true },
    });
  }

  update(
    id: string,
    data: Prisma.ContainerUpdateInput,
    tx?: Prisma.TransactionClient,
  ) {
    return this.getClient(tx).container.update({
      where: { id },
      data,
      include: { zone: true },
    });
  }

  delete(id: string, tx?: Prisma.TransactionClient) {
    return this.getClient(tx).container.delete({
      where: { id },
      include: { zone: true },
    });
  }
}
