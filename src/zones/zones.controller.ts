import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ZonesService } from './zones.service';
import { CreateZoneDto } from './dto/create-zone.dto';
import { AssignContainerDto } from './dto/assign-container.dto';

@ApiTags('zones')
@Controller('zones')
export class ZonesController {
  constructor(private readonly zonesService: ZonesService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список зон хранения' })
  findAll() {
    return this.zonesService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Создать зону хранения' })
  create(@Body() dto: CreateZoneDto) {
    return this.zonesService.create(dto);
  }

  @Post(':id/assign')
  @ApiOperation({ summary: 'Разместить контейнер в зоне' })
  assign(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: AssignContainerDto,
  ) {
    return this.zonesService.assignContainer(id, dto);
  }
}
