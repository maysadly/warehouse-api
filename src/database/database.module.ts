import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ContainersRepository } from '../containers/containers.repository';
import { ZonesRepository } from '../zones/zones.repository';

@Module({
  imports: [PrismaModule],
  providers: [ContainersRepository, ZonesRepository],
  exports: [ContainersRepository, ZonesRepository],
})
export class DatabaseModule {}
