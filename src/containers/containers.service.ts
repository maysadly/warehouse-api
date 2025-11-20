import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, ContainerStatus } from '@prisma/client';
import { PrismaClientKnownRequestError } from '@prisma/client/runtime/library';
import { ContainersRepository } from './containers.repository';
import { ZonesRepository } from '../zones/zones.repository';
import { PrismaService } from '../prisma/prisma.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerStatusDto } from './dto/update-container-status.dto';
import { ContainersGateway } from './containers.gateway';

@Injectable()
export class ContainersService {
  constructor(
    private readonly containersRepository: ContainersRepository,
    private readonly zonesRepository: ZonesRepository,
    private readonly prisma: PrismaService,
    private readonly containersGateway: ContainersGateway,
  ) {}

  findAll() {
    return this.containersRepository.findAll();
  }

  async create(dto: CreateContainerDto) {
    try {
      return await this.prisma.$transaction(async (tx) => {
        let containerData: Prisma.ContainerCreateInput = {
          number: dto.number,
          type: dto.type,
          status: dto.status ?? ContainerStatus.CREATED,
        };

        if (dto.zoneId) {
          const zone = await this.zonesRepository.findById(dto.zoneId, tx);
          if (!zone) {
            throw new NotFoundException('Zone not found');
          }
          if (zone.currentLoad + 1 > zone.capacity) {
            throw new BadRequestException('Zone Overloaded');
          }

          containerData = {
            ...containerData,
            status: dto.status ?? ContainerStatus.STORED,
            zone: { connect: { id: zone.id } },
          };

          const container = await this.containersRepository.create(
            containerData,
            tx,
          );
          await this.zonesRepository.adjustLoad(zone.id, 1, tx);
          const refreshed = await this.containersRepository.findById(
            container.id,
            tx,
          );
          if (refreshed) {
            this.containersGateway.emitContainerUpdated(refreshed);
            return refreshed;
          }
          return container;
        }

        const container = await this.containersRepository.create(
          containerData,
          tx,
        );
        this.containersGateway.emitContainerUpdated(container);
        return container;
      });
    } catch (error) {
      if (
        error instanceof PrismaClientKnownRequestError &&
        error.code === 'P2002'
      ) {
        throw new ConflictException('Container number already exists');
      }
      throw error;
    }
  }

  async updateStatus(id: string, dto: UpdateContainerStatusDto) {
    return this.prisma.$transaction(async (tx) => {
      const container = await this.containersRepository.findById(id, tx);
      if (!container) {
        throw new NotFoundException('Container not found');
      }

      if (container.status === dto.status) {
        return container;
      }

      if (dto.status === ContainerStatus.DEPARTED && container.zoneId) {
        await this.zonesRepository.adjustLoad(container.zoneId, -1, tx);
        await this.containersRepository.updateZone(container.id, null, tx);
      }

      const updated = await this.containersRepository.updateStatus(
        id,
        dto.status,
        tx,
      );
      this.containersGateway.emitContainerUpdated(updated);
      return updated;
    });
  }
}
