import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { FinanzasService } from './finanzas.service';
import { GetUser } from '../common/decorators/get-user.decorator';

@ApiBearerAuth()
@ApiTags('Finanzas')
@Controller('finanzas')
export class FinanzasController {
  constructor(private readonly service: FinanzasService) {}

  @Post('honorarios')
  createHonorario(@Body() dto: any) {
    return this.service.createHonorario(dto);
  }

  @Get('honorarios/:expedienteId')
  findHonorarios(@Param('expedienteId') id: string) {
    return this.service.findHonorariosByExpediente(id);
  }

  @Patch('cuotas/actualizar-vencidas')
  actualizarCuotasVencidas() {
    return this.service.actualizarCuotasVencidas();
  }

  @Post('cuotas')
  createCuota(@Body() dto: any) {
    return this.service.createCuota(dto);
  }

  @Get('cuotas/:expedienteId')
  findCuotas(@Param('expedienteId') id: string) {
    return this.service.findCuotasByExpediente(id);
  }

  @Patch('cuotas/:id/pagar')
  pagarCuota(@Param('id') id: string, @Body() dto: any) {
    return this.service.pagarCuota(id, dto);
  }

  @Post('pagos')
  createPago(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.createPago({ ...dto, registradoPorId: userId });
  }

  @Get('pagos/:expedienteId')
  findPagos(@Param('expedienteId') id: string) {
    return this.service.findPagosByExpediente(id);
  }

  @Post('gastos')
  createGasto(@Body() dto: any, @GetUser('id') userId: string) {
    return this.service.createGasto({ ...dto, registradoPorId: userId });
  }

  @Get('gastos/:expedienteId')
  findGastos(@Param('expedienteId') id: string) {
    return this.service.findGastosByExpediente(id);
  }

  @Get('resumen/expediente/:id')
  resumenExpediente(@Param('id') id: string) {
    return this.service.resumenFinanciero(id);
  }

  @Get('resumen/estudio')
  resumenEstudio(@GetUser('estudioId') estudioId: string) {
    return this.service.resumenEstudio(estudioId);
  }
}
