import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AuditoriaService } from './auditoria.service';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Auditoria')
@Controller('auditoria')
export class AuditoriaController {
  constructor(private readonly service: AuditoriaService) {}

  @Get()
  findAll(@GetUser('estudioId') estudioId: string) {
    return this.service.findAll(estudioId);
  }

  @Post()
  create(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.create({ ...dto, usuarioId: userId });
  }
}
