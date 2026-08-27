import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  await prisma.notificacion.deleteMany();
  await prisma.cuota.deleteMany();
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
    data: { nombre: 'Estudio Jurídico San Juan', slug: 'estudio-juridico-san-juan', direccion: 'Av. Corrientes 1234, Piso 5, CABA', telefono: '+54 11 1234-5678', email: 'contacto@estudiojuridicosanjuan.com' },
  });

  const hash = await bcrypt.hash('password123', 10);

  const socio = await prisma.usuario.create({
    data: { email: 'socio@perezasociados.com', password: hash, nombre: 'Dr. Juan', apellido: 'Pérez', rol: 'SOCIO', permisos: JSON.stringify(['*']), telefono: '+54 11 9999-1111', estudioId: estudio.id },
  });

  const abogado1 = await prisma.usuario.create({
    data: { email: 'maria@perezasociados.com', password: hash, nombre: 'Dra. María', apellido: 'González', rol: 'ABOGADO', permisos: JSON.stringify(['expedientes:ver', 'expedientes:crear', 'clientes:ver', 'clientes:crear', 'pagos:registrar', 'finanzas:ver']), telefono: '+54 11 9999-2222', estudioId: estudio.id },
  });

  const abogado2 = await prisma.usuario.create({
    data: { email: 'carlos@perezasociados.com', password: hash, nombre: 'Dr. Carlos', apellido: 'Rodríguez', rol: 'ABOGADO', permisos: JSON.stringify(['expedientes:ver', 'expedientes:crear', 'clientes:ver', 'pagos:registrar']), telefono: '+54 11 9999-3333', estudioId: estudio.id },
  });

  const admin = await prisma.usuario.create({
    data: { email: 'admin@perezasociados.com', password: hash, nombre: 'Administración', apellido: 'General', rol: 'ADMINISTRATIVO', permisos: JSON.stringify(['clientes:ver', 'pagos:registrar', 'documentos:ver']), estudioId: estudio.id },
  });

  const cliente1 = await prisma.cliente.create({
    data: { tipo: 'PERSONA_FISICA', nombre: 'Roberto', apellido: 'Fernández', dni: '20345678', cuit: '20-34567890-1', telefono: '+54 11 9876-5432', email: 'roberto.f@gmail.com', direccion: 'Av. Santa Fe 567, Palermo', ciudad: 'CABA', provincia: 'Buenos Aires', prioridad: 'ALTA', estudioId: estudio.id },
  });

  const cliente2 = await prisma.cliente.create({
    data: { tipo: 'EMPRESA', nombre: 'TechCorp', razonSocial: 'TechCorp Argentina S.A.', cuit: '30-12345678-9', telefono: '+54 11 5555-4444', email: 'legal@techcorp.com', direccion: 'Puerto Madero 890, Torre 2', ciudad: 'CABA', provincia: 'Buenos Aires', prioridad: 'MEDIA', estudioId: estudio.id },
  });

  const cliente3 = await prisma.cliente.create({
    data: { tipo: 'PERSONA_FISICA', nombre: 'Laura', apellido: 'Martínez', dni: '28456789', cuit: '27-45678901-2', telefono: '+54 11 3333-2222', email: 'laura.m@hotmail.com', direccion: 'Av. Cabildo 1200', ciudad: 'CABA', provincia: 'Buenos Aires', prioridad: 'MEDIA', moroso: true, estudioId: estudio.id },
  });

  await prisma.contacto.createMany({
    data: [
      { nombre: 'Roberto Fernández', cargo: 'Titular', telefono: '+54 11 9876-5432', email: 'roberto.f@gmail.com', principal: true, clienteId: cliente1.id },
      { nombre: 'Lic. Ana Torres', cargo: 'Gerente Legal', telefono: '+54 11 5555-4445', email: 'atorres@techcorp.com', principal: true, clienteId: cliente2.id },
      { nombre: 'Ing. Martín López', cargo: 'CEO', telefono: '+54 11 5555-4446', email: 'mlopez@techcorp.com', principal: false, clienteId: cliente2.id },
    ],
  });

  const exp1 = await prisma.expediente.create({
    data: { numero: 'EXP-2024-001', caratula: 'Fernández c/ Aseguradora La Federal S.A. s/ Daños y perjuicios', fuero: 'Civil y Comercial', juzgado: 'Juzgado Civil y Comercial N° 12', secretaria: 'Secretaría N° 24', jurisdiccion: 'CABA', estado: 'ACTIVO', estadoProcesal: 'Prueba', prioridad: 'ALTA', descripcion: 'Reclamo por incumplimiento de póliza de seguro. Siniestro del 15/03/2023.', etiquetas: JSON.stringify(['URGENTE', 'SEGUROS']), fechaInicio: new Date('2024-01-15'), clienteId: cliente1.id, abogadoId: socio.id, estudioId: estudio.id },
  });

  const exp2 = await prisma.expediente.create({
    data: { numero: 'EXP-2024-002', caratula: 'TechCorp Argentina S.A. c/ Proveedor X s/ Incumplimiento contractual', fuero: 'Comercial', juzgado: 'Juzgado Comercial N° 5', secretaria: 'Secretaría N° 10', jurisdiccion: 'CABA', estado: 'ACTIVO', estadoProcesal: 'Contestación de demanda', prioridad: 'MEDIA', descripcion: 'Recupero por incumplimiento de contrato de suministro de equipos informáticos.', etiquetas: JSON.stringify(['EMPRESAS', 'CONTRATOS']), fechaInicio: new Date('2024-02-10'), clienteId: cliente2.id, abogadoId: abogado1.id, estudioId: estudio.id },
  });

  const exp3 = await prisma.expediente.create({
    data: { numero: 'EXP-2024-003', caratula: 'Martínez c/ Inmobiliaria del Sol s/ Rescisión contractual', fuero: 'Civil y Comercial', juzgado: 'Juzgado Civil y Comercial N° 8', secretaria: 'Secretaría N° 16', jurisdiccion: 'CABA', estado: 'ACTIVO', estadoProcesal: 'Demanda inicial presentada', prioridad: 'MEDIA', descripcion: 'Rescisión de contrato de compraventa por vicios ocultos.', etiquetas: JSON.stringify(['INMOBILIARIO']), fechaInicio: new Date('2024-03-05'), clienteId: cliente3.id, abogadoId: abogado2.id, estudioId: estudio.id },
  });

  const honorario1 = await prisma.honorario.create({
    data: { montoTotal: 2500000, modalidad: 'FIJO', cuotas: 5, descripcion: 'Honorarios totales por representación', expedienteId: exp1.id },
  });

  const honorario2 = await prisma.honorario.create({
    data: { montoTotal: 3000000, modalidad: 'PORCENTAJE', porcentaje: 15, cuotas: 1, descripcion: '15% sobre lo que se recupere', expedienteId: exp2.id },
  });

  const honorario3 = await prisma.honorario.create({
    data: { montoTotal: 1800000, modalidad: 'MIXTO', porcentaje: 10, cuotas: 3, descripcion: 'Retainer + 10% sobre resultado', expedienteId: exp3.id },
  });

  await prisma.cuota.createMany({
    data: [
      { numero: 1, monto: 500000, fechaVencimiento: new Date('2024-01-20'), estado: 'PAGADA', metodoPago: 'TRANSFERENCIA', expedienteId: exp1.id },
      { numero: 2, monto: 500000, fechaVencimiento: new Date('2024-02-20'), estado: 'PAGADA', metodoPago: 'TRANSFERENCIA', expedienteId: exp1.id },
      { numero: 3, monto: 500000, fechaVencimiento: new Date('2024-03-20'), estado: 'VENCIDA', expedienteId: exp1.id },
      { numero: 4, monto: 500000, fechaVencimiento: new Date('2024-04-20'), estado: 'PENDIENTE', expedienteId: exp1.id },
      { numero: 5, monto: 500000, fechaVencimiento: new Date('2024-05-20'), estado: 'PENDIENTE', expedienteId: exp1.id },
      { numero: 1, monto: 600000, fechaVencimiento: new Date('2024-04-10'), estado: 'PENDIENTE', expedienteId: exp3.id },
      { numero: 2, monto: 600000, fechaVencimiento: new Date('2024-05-10'), estado: 'PENDIENTE', expedienteId: exp3.id },
      { numero: 3, monto: 600000, fechaVencimiento: new Date('2024-06-10'), estado: 'PENDIENTE', expedienteId: exp3.id },
    ],
  });

  await prisma.pago.createMany({
    data: [
      { monto: 500000, fecha: new Date('2024-01-20'), metodo: 'TRANSFERENCIA', tipo: 'PARCIAL', expedienteId: exp1.id, honorarioId: honorario1.id, clienteId: cliente1.id, registradoPorId: socio.id },
      { monto: 500000, fecha: new Date('2024-02-20'), metodo: 'TRANSFERENCIA', tipo: 'PARCIAL', expedienteId: exp1.id, honorarioId: honorario1.id, clienteId: cliente1.id, registradoPorId: socio.id },
      { monto: 3000000, fecha: new Date('2024-03-01'), metodo: 'CHEQUE', tipo: 'TOTAL', expedienteId: exp2.id, clienteId: cliente2.id, registradoPorId: abogado1.id },
    ],
  });

  await prisma.gasto.createMany({
    data: [
      { concepto: 'Tasa de justicia', monto: 45000, fecha: new Date('2024-01-16'), tipo: 'JUDICIAL', expedienteId: exp1.id, registradoPorId: socio.id },
      { concepto: 'Perito contador', monto: 180000, fecha: new Date('2024-03-05'), tipo: 'EXTRAORDINARIO', expedienteId: exp2.id, registradoPorId: abogado1.id },
      { concepto: 'Gastos de escribanía', monto: 35000, fecha: new Date('2024-03-10'), tipo: 'JUDICIAL', expedienteId: exp3.id, registradoPorId: abogado2.id },
    ],
  });

  await prisma.actuacion.createMany({
    data: [
      { tipo: 'ESCRITO', titulo: 'Demanda inicial presentada', descripcion: 'Se presentó demanda con todos los anexos', fecha: new Date('2024-01-15'), expedienteId: exp1.id, creadoPorId: socio.id },
      { tipo: 'AUDIENCIA', titulo: 'Audiencia de conciliación', descripcion: 'No hubo acuerdo. Se pasó a etapa de prueba.', fecha: new Date('2024-03-10'), expedienteId: exp1.id, creadoPorId: socio.id },
      { tipo: 'ESCRITO', titulo: 'Contestación de demanda', descripcion: 'El demandado contestó opponiendo prescripción', fecha: new Date('2024-02-20'), expedienteId: exp2.id, creadoPorId: abogado1.id },
      { tipo: 'RESOLUCION', titulo: 'Auto de admisión', descripcion: 'Se admitió la demanda y se citó a mediación', fecha: new Date('2024-03-12'), expedienteId: exp3.id, creadoPorId: abogado2.id },
    ],
  });

  await prisma.recordatorio.createMany({
    data: [
      { titulo: 'Audiencia de prueba', descripcion: 'Llevar peritos y documentación', fechaInicio: new Date('2024-06-15T10:00:00'), tipo: 'AUDIENCIA', usuarioId: socio.id, expedienteId: exp1.id },
      { titulo: 'Vencimiento plazo pericia', fechaInicio: new Date('2024-05-30'), tipo: 'VENCIMIENTO', usuarioId: abogado1.id, expedienteId: exp2.id },
    ],
  });

  await prisma.notificacion.createMany({
    data: [
      { titulo: 'Cuota vencida', mensaje: 'La cuota N°3 del expediente EXP-2024-001 está vencida desde el 20/03/2024', tipo: 'PAGO', fecha: new Date('2024-03-21'), fechaVencimiento: new Date('2024-03-21'), prioridad: 'ALTA', usuarioId: socio.id, expedienteId: exp1.id },
      { titulo: 'Audiencia próxima', mensaje: 'Audiencia de prueba programada para el 15/06/2024 a las 10:00', tipo: 'AUDIENCIA', fecha: new Date('2024-06-10'), fechaVencimiento: new Date('2024-06-15'), prioridad: 'ALTA', usuarioId: socio.id, expedienteId: exp1.id },
      { titulo: 'Pago registrado', mensaje: 'Se registró un pago total de $3.000.000 en el expediente EXP-2024-002', tipo: 'PAGO', fecha: new Date('2024-03-01'), prioridad: 'MEDIA', usuarioId: abogado1.id, expedienteId: exp2.id },
      { titulo: 'Cliente moroso', mensaje: 'El cliente Laura Martínez tiene pagos pendientes', tipo: 'CLIENTE', fecha: new Date('2024-04-01'), prioridad: 'ALTA', usuarioId: socio.id, expedienteId: exp3.id },
    ],
  });

  console.log('Seed completado exitosamente');
  console.log('Usuarios de prueba:');
  console.log('  SOCIO: socio@perezasociados.com / password123');
  console.log('  ABOGADO 1: maria@perezasociados.com / password123');
  console.log('  ABOGADO 2: carlos@perezasociados.com / password123');
  console.log('  ADMIN: admin@perezasociados.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
