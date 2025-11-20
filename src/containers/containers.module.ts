import { Module } from '@nestjs/common';
import { ContainersController } from './containers.controller';
import { ContainersService } from './containers.service';
import { ContainersGateway } from './containers.gateway';
import { DatabaseModule } from '../database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [ContainersController],
  providers: [ContainersService, ContainersGateway],
  exports: [ContainersService, ContainersGateway],
})
export class ContainersModule {}
