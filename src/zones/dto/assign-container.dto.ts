import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsUUID } from 'class-validator';

export class AssignContainerDto {
  @ApiProperty({ description: 'ID контейнера, который требуется разместить' })
  @IsString()
  @IsUUID()
  containerId: string;
}
