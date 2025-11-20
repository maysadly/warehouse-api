import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { ContainersService } from './containers.service';
import { CreateContainerDto } from './dto/create-container.dto';
import { UpdateContainerStatusDto } from './dto/update-container-status.dto';

@ApiTags('containers')
@Controller('containers')
export class ContainersController {
  constructor(private readonly containersService: ContainersService) {}

  @Get()
  @ApiOperation({ summary: 'Получить список контейнеров' })
  findAll() {
    return this.containersService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Добавить контейнер' })
  create(@Body() dto: CreateContainerDto) {
    return this.containersService.create(dto);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Обновить статус контейнера' })
  updateStatus(
    @Param('id', new ParseUUIDPipe()) id: string,
    @Body() dto: UpdateContainerStatusDto,
  ) {
    return this.containersService.updateStatus(id, dto);
  }
}
