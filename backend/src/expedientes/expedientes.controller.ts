import { Controller, Get, Post, Patch, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ExpedientesService } from './expedientes.service';
import { CreateExpedienteDto } from './dto/create-expediente.dto';
import { UpdateExpedienteDto } from './dto/update-expediente.dto';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Expedientes')
@Controller('expedientes')
export class ExpedientesController {
  constructor(private readonly service: ExpedientesService) {}

  @Post()
  create(@Body() dto: CreateExpedienteDto, @GetUser('estudioId') estudioId: string) {
    return this.service.create({ ...dto, estudioId });
  }

  @Get()
  findAll(@GetUser('estudioId') estudioId: string) {
    return this.service.findAll(estudioId);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateExpedienteDto) {
    return this.service.update(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
