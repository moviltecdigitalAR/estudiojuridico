import { Controller, Get, Post, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { ActuacionesService } from './actuaciones.service';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Actuaciones')
@Controller('actuaciones')
export class ActuacionesController {
  constructor(private readonly service: ActuacionesService) {}

  @Post()
  create(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.create({ ...dto, creadoPorId: userId });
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
