import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class DocumentosService {
  constructor(private prisma: PrismaService) {}

  create(data: any) {
    return this.prisma.documento.create({ data });
  }

  findByExpediente(expedienteId: string) {
    return this.prisma.documento.findMany({
      where: { expedienteId },
      orderBy: { createdAt: 'desc' },
    });
  }

  remove(id: string) {
    return this.prisma.documento.delete({ where: { id } });
  }
}
