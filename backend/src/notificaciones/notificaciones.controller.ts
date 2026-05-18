import { Controller, Get, Post, Patch, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { NotificacionesService } from './notificaciones.service';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Notificaciones')
@Controller('notificaciones')
export class NotificacionesController {
  constructor(private readonly service: NotificacionesService) {}

  @Post()
  create(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.create({ ...dto, usuarioId: userId });
  }

  @Get()
  findAll(@GetUser('estudioId') estudioId: string) {
    return this.service.findAll(estudioId);
  }

  @Get('mis-notificaciones')
  findByUsuario(@GetUser('id') userId: string) {
    return this.service.findByUsuario(userId);
  }

  @Patch(':id/leida')
  marcarLeida(@Param('id') id: string) {
    return this.service.marcarLeida(id);
  }

  @Patch('marcar-todas-leidas')
  marcarTodasLeidas(@GetUser('id') userId: string) {
    return this.service.marcarTodasLeidas(userId);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(id);
  }
}
