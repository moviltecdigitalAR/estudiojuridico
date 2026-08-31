import { Injectable } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

@Injectable()
export class FinanzasService {
  constructor(private prisma: PrismaService) {}

  // Honorarios
  async createHonorario(data: any) {
    const { expedienteId, montoTotal, cuotas = 1, ...rest } = data;
    const honorario = await this.prisma.honorario.create({
      data: { expedienteId, montoTotal, cuotas, ...rest },
    });

    if (cuotas >= 1) {
      const montoCuota = Math.round((montoTotal / cuotas) * 100) / 100;
      const hoy = new Date();
      for (let i = 0; i < cuotas; i++) {
        const vencimiento = new Date(hoy);
        vencimiento.setDate(vencimiento.getDate() + (i + 1) * 30);
        await this.prisma.cuota.create({
          data: {
            numero: i + 1,
            monto: i === cuotas - 1 ? montoTotal - montoCuota * (cuotas - 1) : montoCuota,
            fechaVencimiento: vencimiento,
            expedienteId,
          },
        });
      }
    }

    return honorario;
  }

  findHonorariosByExpediente(expedienteId: string) {
    return this.prisma.honorario.findMany({
      where: { expedienteId },
      include: { pagos: true },
    });
  }

  // Cuotas
  createCuota(data: any) {
    return this.prisma.cuota.create({ data });
  }

  findCuotasByExpediente(expedienteId: string) {
    return this.prisma.cuota.findMany({
      where: { expedienteId },
      orderBy: { numero: 'asc' },
    });
  }

  async actualizarCuotasVencidas() {
    const ahora = new Date();
    const { count } = await this.prisma.cuota.updateMany({
      where: {
        estado: 'PENDIENTE',
        fechaVencimiento: { lt: ahora },
      },
      data: { estado: 'VENCIDA' },
    });
    return { actualizadas: count };
  }

  async pagarCuota(cuotaId: string, data: any) {
    const cuota = await this.prisma.cuota.update({
      where: { id: cuotaId },
      data: {
        estado: 'PAGADA',
        fechaPago: new Date(),
        metodoPago: data.metodoPago,
        comprobante: data.comprobante,
        observaciones: data.observaciones,
        pagoId: data.pagoId,
      },
    });
    return cuota;
  }

  // Pagos
  createPago(data: any) {
    return this.prisma.pago.create({ data });
  }

  findPagosByExpediente(expedienteId: string) {
    return this.prisma.pago.findMany({ where: { expedienteId } });
  }

  // Gastos
  createGasto(data: any) {
    return this.prisma.gasto.create({ data });
  }

  findGastosByExpediente(expedienteId: string) {
    return this.prisma.gasto.findMany({ where: { expedienteId } });
  }

  async resumenFinanciero(expedienteId: string) {
    const honorarios = await this.prisma.honorario.findMany({
      where: { expedienteId },
      include: { pagos: true },
    });
    const pagos = await this.prisma.pago.findMany({ where: { expedienteId } });
    const gastos = await this.prisma.gasto.findMany({ where: { expedienteId } });
    const cuotas = await this.prisma.cuota.findMany({ where: { expedienteId } });

    const totalPactado = honorarios.reduce((sum, h) => sum + h.montoTotal, 0);
    const totalCobrado = pagos.reduce((sum, p) => sum + p.monto, 0);
    const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
    const saldoPendiente = totalPactado - totalCobrado;
    const rentabilidad = totalCobrado - totalGastos;

    const cuotasPendientes = cuotas.filter((c) => c.estado === 'PENDIENTE').length;
    const cuotasVencidas = cuotas.filter((c) => c.estado === 'VENCIDA').length;
    const cuotasPagadas = cuotas.filter((c) => c.estado === 'PAGADA').length;

    return {
      totalPactado,
      totalCobrado,
      saldoPendiente,
      totalGastos,
      rentabilidad,
      cuotas: { total: cuotas.length, pendientes: cuotasPendientes, vencidas: cuotasVencidas, pagadas: cuotasPagadas },
    };
  }

  async resumenEstudio(estudioId: string) {
    const expedientes = await this.prisma.expediente.findMany({
      where: { estudioId },
      include: { honorarios: { include: { pagos: true } }, pagos: true, gastos: true, cuotas: true },
    });

    let totalPactado = 0;
    let totalCobrado = 0;
    let totalGastos = 0;
    let cuotasVencidas = 0;
    let cuotasPendientes = 0;

    for (const exp of expedientes) {
      totalPactado += exp.honorarios.reduce((s, h) => s + h.montoTotal, 0);
      totalCobrado += exp.pagos.reduce((s, p) => s + p.monto, 0);
      totalGastos += exp.gastos.reduce((s, g) => s + g.monto, 0);
      cuotasVencidas += exp.cuotas.filter((c) => c.estado === 'VENCIDA').length;
      cuotasPendientes += exp.cuotas.filter((c) => c.estado === 'PENDIENTE').length;
    }

    return {
      totalExpedientes: expedientes.length,
      totalPactado,
      totalCobrado,
      saldoPendiente: totalPactado - totalCobrado,
      totalGastos,
      rentabilidad: totalCobrado - totalGastos,
      cuotasVencidas,
      cuotasPendientes,
    };
  }
}
