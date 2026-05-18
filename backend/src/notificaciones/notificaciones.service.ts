import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class NotificacionesService {
  constructor(private prisma: PrismaService) {}

  create(data: any) {
    return this.prisma.notificacion.create({ data });
  }

  findAll(estudioId: string) {
    return this.prisma.notificacion.findMany({
      where: { usuario: { estudioId } },
      orderBy: { createdAt: 'desc' },
      include: { expediente: { select: { numero: true, caratula: true } } },
    });
  }

  findByUsuario(usuarioId: string) {
    return this.prisma.notificacion.findMany({
      where: { usuarioId },
      orderBy: { createdAt: 'desc' },
      include: { expediente: { select: { numero: true, caratula: true } } },
    });
  }

  async marcarLeida(id: string) {
    return this.prisma.notificacion.update({
      where: { id },
      data: { leida: true },
    });
  }

  async marcarTodasLeidas(usuarioId: string) {
    return this.prisma.notificacion.updateMany({
      where: { usuarioId, leida: false },
      data: { leida: true },
    });
  }

  remove(id: string) {
    return this.prisma.notificacion.delete({ where: { id } });
  }
}
