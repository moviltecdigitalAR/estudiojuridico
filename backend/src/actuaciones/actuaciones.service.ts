import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class ActuacionesService {
  constructor(private prisma: PrismaService) {}

  create(data: any) {
    return this.prisma.actuacion.create({ data });
  }

  findByExpediente(expedienteId: string) {
    return this.prisma.actuacion.findMany({
      where: { expedienteId },
      orderBy: { fecha: 'desc' },
      include: { creadoPor: { select: { id: true, nombre: true, apellido: true } } },
    });
  }

  remove(id: string) {
    return this.prisma.actuacion.delete({ where: { id } });
  }
}
