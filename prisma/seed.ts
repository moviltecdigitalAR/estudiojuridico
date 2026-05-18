import { PrismaClient, Rol, TipoCliente, EstadoExpediente, Prioridad, ModalidadHonorario, MetodoPago, TipoActuacion } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function main() {
  await prisma.pago.deleteMany();
  await prisma.honorario.deleteMany();
  await prisma.gasto.deleteMany();
  await prisma.actuacion.deleteMany();
  await prisma.documento.deleteMany();
  await prisma.recordatorio.deleteMany();
  await prisma.auditoria.deleteMany();
  await prisma.expediente.deleteMany();
  await prisma.contacto.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.usuario.deleteMany();
  await prisma.estudio.deleteMany();

  const estudio = await prisma.estudio.create({
    data: { nombre: 'Estudio Jurídico LexFlow', slug: 'lexflow', direccion: 'Av. Corrientes 1234, CABA', telefono: '+54 11 1234-5678', email: 'contacto@lexflow.com' },
  });

  const hash = await bcrypt.hash('password123', 10);

  const admin = await prisma.usuario.create({
    data: { email: 'admin@lexflow.com', password: hash, nombre: 'Super', apellido: 'Admin', rol: Rol.SUPER_ADMIN, estudioId: estudio.id },
  });

  const socio = await prisma.usuario.create({
    data: { email: 'socio@lexflow.com', password: hash, nombre: 'Juan', apellido: 'Pérez', rol: Rol.SOCIO, estudioId: estudio.id },
  });

  const abogado = await prisma.usuario.create({
    data: { email: 'abogado@lexflow.com', password: hash, nombre: 'María', apellido: 'González', rol: Rol.ABOGADO, estudioId: estudio.id },
  });

  const cliente1 = await prisma.cliente.create({
    data: { tipo: TipoCliente.PERSONA_FISICA, nombre: 'Roberto', apellido: 'Fernández', dni: '20345678', cuit: '20-34567890-1', telefono: '+54 11 9876-5432', email: 'roberto@mail.com', direccion: 'Av. Santa Fe 567', ciudad: 'CABA', estudioId: estudio.id },
  });

  const cliente2 = await prisma.cliente.create({
    data: { tipo: TipoCliente.EMPRESA, nombre: 'TechCorp', razonSocial: 'TechCorp Argentina S.A.', cuit: '30-12345678-9', telefono: '+54 11 5555-4444', email: 'legal@techcorp.com', direccion: 'Puerto Madero 890', ciudad: 'CABA', estudioId: estudio.id },
  });

  const exp1 = await prisma.expediente.create({
    data: { numero: 'EXP-2024-001', caratula: 'Fernández c/ Aseguradora La Federal S.A. s/ Daños y perjuicios', fuero: 'Civil y Comercial', juzgado: 'Juzgado Civil y Comercial N° 12', secretaria: 'Secretaría N° 24', jurisdiccion: 'CABA', estado: EstadoExpediente.ACTIVO, prioridad: Prioridad.ALTA, descripcion: 'Reclamo por incumplimiento de póliza', fechaInicio: new Date('2024-01-15'), clienteId: cliente1.id, abogadoId: socio.id, estudioId: estudio.id },
  });

  const exp2 = await prisma.expediente.create({
    data: { numero: 'EXP-2024-002', caratula: 'TechCorp Argentina S.A. c/ Proveedor X s/ Incumplimiento contractual', fuero: 'Comercial', juzgado: 'Juzgado Comercial N° 5', secretaria: 'Secretaría N° 10', jurisdiccion: 'CABA', estado: EstadoExpediente.ACTIVO, prioridad: Prioridad.MEDIA, descripcion: 'Recupero por incumplimiento de contrato de suministro', fechaInicio: new Date('2024-02-10'), clienteId: cliente2.id, abogadoId: abogado.id, estudioId: estudio.id },
  });

  const honorario1 = await prisma.honorario.create({
    data: { montoTotal: 2500000.00, modalidad: ModalidadHonorario.FIJO, cuotas: 5, descripcion: 'Honorarios totales por representación', expedienteId: exp1.id },
  });

  await prisma.pago.createMany({
    data: [
      { monto: 500000.00, fecha: new Date('2024-01-20'), metodo: MetodoPago.TRANSFERENCIA, expedienteId: exp1.id, honorarioId: honorario1.id, clienteId: cliente1.id, registradoPorId: socio.id },
      { monto: 500000.00, fecha: new Date('2024-02-20'), metodo: MetodoPago.TRANSFERENCIA, expedienteId: exp1.id, honorarioId: honorario1.id, clienteId: cliente1.id, registradoPorId: socio.id },
      { monto: 3000000.00, fecha: new Date('2024-03-01'), metodo: MetodoPago.CHEQUE, expedienteId: exp2.id, clienteId: cliente2.id, registradoPorId: abogado.id },
    ],
  });

  await prisma.gasto.createMany({
    data: [
      { concepto: 'Tasa de justicia', monto: 45000.00, fecha: new Date('2024-01-16'), tipo: 'JUDICIAL', expedienteId: exp1.id, registradoPorId: socio.id },
      { concepto: 'Perito contador', monto: 180000.00, fecha: new Date('2024-03-05'), tipo: 'EXTRAORDINARIO', expedienteId: exp2.id, registradoPorId: abogado.id },
    ],
  });

  await prisma.actuacion.createMany({
    data: [
      { tipo: TipoActuacion.ESCRITO, titulo: 'Demanda inicial presentada', descripcion: 'Se presentó demanda con todos los anexos', fecha: new Date('2024-01-15'), expedienteId: exp1.id, creadoPorId: socio.id },
      { tipo: TipoActuacion.AUDIENCIA, titulo: 'Audiencia de conciliación', descripcion: 'No hubo acuerdo. Se pasó a prueba.', fecha: new Date('2024-03-10'), expedienteId: exp1.id, creadoPorId: socio.id },
      { tipo: TipoActuacion.ESCRITO, titulo: 'Contestación de demanda', descripcion: 'El demandado contestó opponiendo prescripción', fecha: new Date('2024-02-20'), expedienteId: exp2.id, creadoPorId: abogado.id },
    ],
  });

  await prisma.recordatorio.createMany({
    data: [
      { titulo: 'Audiencia de prueba', descripcion: 'Llevar peritos y documentación', fechaInicio: new Date('2024-06-15T10:00:00'), tipo: 'AUDIENCIA', usuarioId: socio.id, expedienteId: exp1.id },
      { titulo: 'Vencimiento plazo pericia', fechaInicio: new Date('2024-05-30'), tipo: 'VENCIMIENTO', usuarioId: abogado.id, expedienteId: exp2.id },
    ],
  });

  console.log('Seed completado exitosamente');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
