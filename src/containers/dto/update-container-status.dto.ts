import { ApiProperty } from '@nestjs/swagger';
import { ContainerStatus } from '@prisma/client';
import { IsEnum } from 'class-validator';

export class UpdateContainerStatusDto {
  @ApiProperty({ enum: ContainerStatus })
  @IsEnum(ContainerStatus)
  status: ContainerStatus;
}
