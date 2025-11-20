import { Module } from '@nestjs/common';
import { ZonesController } from './zones.controller';
import { ZonesService } from './zones.service';
import { DatabaseModule } from '../database/database.module';
import { ContainersModule } from '../containers/containers.module';

@Module({
  imports: [DatabaseModule, ContainersModule],
  controllers: [ZonesController],
  providers: [ZonesService],
})
export class ZonesModule {}
