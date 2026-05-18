import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import { CreateExpedienteDto } from './dto/create-expediente.dto';
import { UpdateExpedienteDto } from './dto/update-expediente.dto';

@Injectable()
export class ExpedientesService {
  constructor(private prisma: PrismaService) {}

  create(dto: CreateExpedienteDto) {
    return this.prisma.expediente.create({ data: dto as any });
  }

  findAll(estudioId: string) {
    return this.prisma.expediente.findMany({
      where: { estudioId },
      include: {
        cliente: { select: { id: true, nombre: true, apellido: true, razonSocial: true } },
        abogado: { select: { id: true, nombre: true, apellido: true } },
        honorarios: { include: { pagos: true } },
        pagos: true,
        gastos: true,
        cuotas: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const e = await this.prisma.expediente.findUnique({
      where: { id },
      include: {
        cliente: true,
        abogado: { select: { id: true, nombre: true, apellido: true, email: true } },
        honorarios: { include: { pagos: true } },
        pagos: true,
        gastos: true,
        actuaciones: { orderBy: { fecha: 'desc' } },
        documentos: true,
        recordatorios: true,
      },
    });
    if (!e) throw new NotFoundException('Expediente no encontrado');
    return e;
  }

  async update(id: string, dto: UpdateExpedienteDto) {
    await this.findOne(id);
    return this.prisma.expediente.update({ where: { id }, data: dto as any });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.expediente.delete({ where: { id } });
  }
}
