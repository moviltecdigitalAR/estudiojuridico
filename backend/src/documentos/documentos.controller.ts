import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { DocumentosService } from './documentos.service';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Documentos')
@Controller('documentos')
export class DocumentosController {
  constructor(private readonly service: DocumentosService) {}

  @Post()
  create(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.create({ ...dto, subidoPorId: userId });
  }

  @Get('expediente/:id')
  findByExpediente(@Param('id') id: string) {
    return this.service.findByExpediente(id);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
