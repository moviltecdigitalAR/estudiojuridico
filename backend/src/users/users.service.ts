import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';
import * as bcrypt from 'bcryptjs';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  findAll(estudioId: string) {
    return this.prisma.usuario.findMany({
      where: estudioId ? { estudioId } : {},
      select: { id: true, email: true, nombre: true, apellido: true, rol: true, permisos: true, activo: true, estudioId: true, telefono: true, ultimoAcceso: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  findOne(id: string) {
    return this.prisma.usuario.findUnique({
      where: { id },
      select: { id: true, email: true, nombre: true, apellido: true, rol: true, permisos: true, activo: true, estudioId: true, telefono: true, ultimoAcceso: true, createdAt: true },
    });
  }

  async create(data: any) {
    const exists = await this.prisma.usuario.findUnique({ where: { email: data.email } });
    if (exists) throw new ConflictException('El email ya está registrado');

    const hash = await bcrypt.hash(data.password, 10);
    return this.prisma.usuario.create({
      data: { ...data, password: hash },
      select: { id: true, email: true, nombre: true, apellido: true, rol: true, permisos: true, activo: true, estudioId: true, telefono: true, createdAt: true },
    });
  }

  async update(id: string, data: any) {
    await this.findOne(id);
    if (data.password) {
      data.password = await bcrypt.hash(data.password, 10);
    }
    return this.prisma.usuario.update({
      where: { id },
      data,
      select: { id: true, email: true, nombre: true, apellido: true, rol: true, permisos: true, activo: true, estudioId: true, telefono: true, createdAt: true },
    });
  }

  async remove(id: string) {
    await this.findOne(id);
    return this.prisma.usuario.update({ where: { id }, data: { activo: false } });
  }
}
