import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ContainerStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { ZonesRepository } from './zones.repository';
import { ContainersRepository } from '../containers/containers.repository';
import { CreateZoneDto } from './dto/create-zone.dto';
import { AssignContainerDto } from './dto/assign-container.dto';
import { ContainersGateway } from '../containers/containers.gateway';

@Injectable()
export class ZonesService {
  constructor(
    private readonly zonesRepository: ZonesRepository,
    private readonly containersRepository: ContainersRepository,
    private readonly prisma: PrismaService,
    private readonly containersGateway: ContainersGateway,
  ) {}

  findAll() {
    return this.zonesRepository.findAll();
  }

  async create(dto: CreateZoneDto) {
    const exists = await this.zonesRepository.findByName(dto.name);
    if (exists) {
      throw new BadRequestException(
        `Zone with name ${dto.name} already exists`,
      );
    }

    return this.zonesRepository.create({ ...dto, currentLoad: 0 });
  }

  async assignContainer(zoneId: string, dto: AssignContainerDto) {
    return this.prisma.$transaction(async (tx) => {
      const zone = await this.zonesRepository.findById(zoneId, tx);
      if (!zone) {
        throw new NotFoundException('Zone not found');
      }

      const container = await this.containersRepository.findById(
        dto.containerId,
        tx,
      );
      if (!container) {
        throw new NotFoundException('Container not found');
      }

      if (container.zoneId === zone.id) {
        return container;
      }

      if (zone.currentLoad + 1 > zone.capacity) {
        throw new BadRequestException('Zone Overloaded');
      }

      if (container.zoneId) {
        await this.zonesRepository.adjustLoad(container.zoneId, -1, tx);
      }

      await this.zonesRepository.adjustLoad(zone.id, 1, tx);

      const updated = await this.containersRepository.update(
        container.id,
        {
          zone: { connect: { id: zone.id } },
          status: ContainerStatus.STORED,
        },
        tx,
      );

      this.containersGateway.emitContainerUpdated(updated);

      return updated;
    });
  }
}
