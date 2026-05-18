import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class AuditoriaService {
  constructor(private prisma: PrismaService) {}

  findAll(estudioId: string) {
    return this.prisma.auditoria.findMany({
      where: { usuario: { estudioId } },
      orderBy: { createdAt: 'desc' },
      include: { usuario: { select: { nombre: true, apellido: true, email: true } } },
    });
  }

  create(data: any) {
    return this.prisma.auditoria.create({ data });
  }
}
