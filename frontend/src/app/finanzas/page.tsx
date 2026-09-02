'use client';

import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import api from '@/lib/api';
import { DollarSign, TrendingUp, ArrowDownRight, ArrowUpRight, CreditCard, Loader2 } from 'lucide-react';

export default function FinanzasPage() {
  const { addToast } = useToast();
  const [resumen, setResumen] = useState<any>(null);
  const [expedientes, setExpedientes] = useState<any[]>([]);
  const [honorarios, setHonorarios] = useState<any[]>([]);
  const [loadingHonorario, setLoadingHonorario] = useState(false);
  const [honorarioForm, setHonorarioForm] = useState({
    expedienteId: '',
    montoTotal: '',
    modalidad: 'FIJO',
    cuotas: '1',
    porcentaje: '',
    descripcion: '',
  });
  const [pagoOpen, setPagoOpen] = useState(false);
  const [pagoLoading, setPagoLoading] = useState(false);
  const [pagoForm, setPagoForm] = useState({
    cuotaId: '',
    expedienteId: '',
    expedienteNumero: '',
    monto: '',
    metodoPago: 'TRANSFERENCIA',
    comprobante: '',
    observaciones: '',
  });
  const [gastoOpen, setGastoOpen] = useState(false);
  const [gastoLoading, setGastoLoading] = useState(false);
  const [gastoForm, setGastoForm] = useState({
    expedienteId: '',
    concepto: '',
    monto: '',
    tipo: 'EXTRAORDINARIO',
    observaciones: '',
  });

  const cargarDatos = async () => {
    const [rResumen, rExp] = await Promise.all([
      api.get('/finanzas/resumen/estudio'),
      api.get('/expedientes'),
    ]);
    setResumen(rResumen.data);
    setExpedientes(rExp.data);
  };

  useEffect(() => {
    api.patch('/finanzas/cuotas/actualizar-vencidas')
      .then(() => cargarDatos())
      .catch(() => cargarDatos());
  }, []);

  useEffect(() => {
    const merged = expedientes.flatMap((exp) => (exp.honorarios || []).map((h: any) => ({
      ...h,
      expedienteNumero: exp.numero,
      clienteNombre: `${exp.cliente?.nombre || ''} ${exp.cliente?.apellido || ''}`.trim(),
    })));
    setHonorarios(merged);
  }, [expedientes]);

  const expedientesOrdenados = useMemo(
    () => [...expedientes].sort((a, b) => a.numero.localeCompare(b.numero)),
    [expedientes]
  );

  const handleHonorarioSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingHonorario(true);
    try {
      const payload: any = {
        expedienteId: honorarioForm.expedienteId,
        montoTotal: Number(honorarioForm.montoTotal),
        modalidad: honorarioForm.modalidad,
        cuotas: Number(honorarioForm.cuotas || 1),
        descripcion: honorarioForm.descripcion || undefined,
      };
      if (honorarioForm.modalidad !== 'FIJO' && honorarioForm.porcentaje) {
        payload.porcentaje = Number(honorarioForm.porcentaje);
      }
      await api.post('/finanzas/honorarios', payload);
      setHonorarioForm({
        expedienteId: '',
        montoTotal: '',
        modalidad: 'FIJO',
        cuotas: '1',
        porcentaje: '',
        descripcion: '',
      });
      await cargarDatos();
      addToast({ title: 'Honorarios registrados', description: 'Se generaron las cuotas correspondientes.' });
    } catch (err: any) {
      const msg = err.response?.data?.message;
      addToast({
        title: 'Error al registrar honorarios',
        description: Array.isArray(msg) ? msg.join(', ') : msg || err.message,
        variant: 'destructive',
      });
    } finally {
      setLoadingHonorario(false);
    }
  };

  const openPagoCuota = (exp: any, cuota: any) => {
    setPagoForm({
      cuotaId: cuota.id,
      expedienteId: exp.id,
      expedienteNumero: exp.numero,
      monto: String(cuota.monto || ''),
      metodoPago: cuota.metodoPago || 'TRANSFERENCIA',
      comprobante: '',
      observaciones: '',
    });
    setPagoOpen(true);
  };

  const handlePagarCuota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pagoForm.cuotaId || !pagoForm.expedienteId) return;
    setPagoLoading(true);
    try {
      const pago = await api.post('/finanzas/pagos', {
        expedienteId: pagoForm.expedienteId,
        monto: Number(pagoForm.monto),
        metodo: pagoForm.metodoPago,
        tipo: 'PARCIAL',
        observaciones: pagoForm.observaciones || undefined,
        comprobante: pagoForm.comprobante || undefined,
      });
      await api.patch(`/finanzas/cuotas/${pagoForm.cuotaId}/pagar`, {
        metodoPago: pagoForm.metodoPago,
        comprobante: pagoForm.comprobante || undefined,
        observaciones: pagoForm.observaciones || undefined,
        pagoId: pago.data.id,
      });
      setPagoOpen(false);
      await cargarDatos();
      addToast({ title: 'Pago registrado', description: 'La cuota fue marcada como pagada.' });
    } catch (err: any) {
      const msg = err.response?.data?.message;
      addToast({
        title: 'Error al registrar pago',
        description: Array.isArray(msg) ? msg.join(', ') : msg || err.message,
        variant: 'destructive',
      });
    } finally {
      setPagoLoading(false);
    }
  };

  const handleGastoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!gastoForm.expedienteId) return;
    setGastoLoading(true);
    try {
      await api.post('/finanzas/gastos', {
        expedienteId: gastoForm.expedienteId,
        concepto: gastoForm.concepto,
        monto: Number(gastoForm.monto),
        tipo: gastoForm.tipo,
        observaciones: gastoForm.observaciones || undefined,
      });
      setGastoOpen(false);
      setGastoForm({ expedienteId: '', concepto: '', monto: '', tipo: 'EXTRAORDINARIO', observaciones: '' });
      await cargarDatos();
      addToast({ title: 'Gasto registrado', description: 'El gasto fue agregado al expediente.' });
    } catch (err: any) {
      const msg = err.response?.data?.message;
      addToast({
        title: 'Error al registrar gasto',
        description: Array.isArray(msg) ? msg.join(', ') : msg || err.message,
        variant: 'destructive',
      });
    } finally {
      setGastoLoading(false);
    }
  };

  return (
    <div className="page-shell space-y-7">
      <div className="page-header">
        <span className="eyebrow">Control económico</span>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Finanzas</h1>
        <p className="text-muted-foreground">Control de honorarios, pagos, gastos y rentabilidad</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="metric-card">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pactado</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.totalPactado?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card className="metric-card metric-card-success">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cobrado</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.totalCobrado?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card className="metric-card metric-card-warning">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Pendiente</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.saldoPendiente?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card className="metric-card metric-card-accent">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rentabilidad</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.rentabilidad?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="expedientes" className="space-y-4">
        <TabsList>
          <TabsTrigger value="expedientes">Por Expediente</TabsTrigger>
          <TabsTrigger value="honorarios">Honorarios</TabsTrigger>
          <TabsTrigger value="cuotas">Cuotas</TabsTrigger>
          <TabsTrigger value="pagos">Pagos</TabsTrigger>
          <TabsTrigger value="gastos">Gastos</TabsTrigger>
        </TabsList>

        <TabsContent value="expedientes">
          <Card className="table-shell">
            <CardHeader className="border-b border-border/60">
              <CardTitle>Rentabilidad por Expediente</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expediente</TableHead>
                    <TableHead>Cliente</TableHead>
                    <TableHead>Pactado</TableHead>
                    <TableHead>Cobrado</TableHead>
                    <TableHead>Pendiente</TableHead>
                    <TableHead>Gastos</TableHead>
                    <TableHead>Rentabilidad</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expedientes.map((exp) => {
                    const pactado = exp.honorarios?.reduce((s: number, h: any) => s + Number(h.montoTotal), 0) || 0;
                    const cobrado = exp.pagos?.reduce((s: number, p: any) => s + Number(p.monto), 0) || 0;
                    const gastos = exp.gastos?.reduce((s: number, g: any) => s + Number(g.monto), 0) || 0;
                    return (
                      <TableRow key={exp.id}>
                        <TableCell className="font-medium">{exp.numero}</TableCell>
                        <TableCell>{exp.cliente?.nombre} {exp.cliente?.apellido}</TableCell>
                        <TableCell>${pactado.toLocaleString('es-AR')}</TableCell>
                        <TableCell>${cobrado.toLocaleString('es-AR')}</TableCell>
                        <TableCell>${(pactado - cobrado).toLocaleString('es-AR')}</TableCell>
                        <TableCell>${gastos.toLocaleString('es-AR')}</TableCell>
                        <TableCell><Badge variant={cobrado - gastos >= 0 ? 'default' : 'destructive'}>${(cobrado - gastos).toLocaleString('es-AR')}</Badge></TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="honorarios">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card className="overflow-hidden">
              <CardHeader className="border-b border-border/60">
                <CardTitle>Registrar Honorarios</CardTitle>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleHonorarioSubmit} className="space-y-4">
                  <div className="space-y-2">
                    <Label>Expediente</Label>
                    <Select
                      value={honorarioForm.expedienteId}
                      onValueChange={(v) => setHonorarioForm({ ...honorarioForm, expedienteId: v })}
                      required
                    >
                      <SelectTrigger><SelectValue placeholder="Seleccionar expediente" /></SelectTrigger>
                      <SelectContent>
                        {expedientesOrdenados.map((exp) => (
                          <SelectItem key={exp.id} value={exp.id}>
                            {exp.numero} — {exp.cliente?.nombre} {exp.cliente?.apellido}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label>Monto total</Label>
                      <Input
                        type="number"
                        min="0"
                        value={honorarioForm.montoTotal}
                        onChange={(e) => setHonorarioForm({ ...honorarioForm, montoTotal: e.target.value })}
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Modalidad</Label>
                      <Select
                        value={honorarioForm.modalidad}
                        onValueChange={(v) => setHonorarioForm({ ...honorarioForm, modalidad: v })}
                      >
                        <SelectTrigger><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="FIJO">Fijo</SelectItem>
                          <SelectItem value="PORCENTAJE">Porcentaje</SelectItem>
                          <SelectItem value="MIXTO">Mixto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {honorarioForm.modalidad !== 'FIJO' && (
                    <div className="space-y-2">
                      <Label>Porcentaje</Label>
                      <Input
                        type="number"
                        min="0"
                        step="0.1"
                        value={honorarioForm.porcentaje}
                        onChange={(e) => setHonorarioForm({ ...honorarioForm, porcentaje: e.target.value })}
                      />
                    </div>
                  )}
                  <div className="space-y-2">
                    <Label>Cuotas</Label>
                    <Input
                      type="number"
                      min="1"
                      value={honorarioForm.cuotas}
                      onChange={(e) => setHonorarioForm({ ...honorarioForm, cuotas: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descripción</Label>
                    <Input
                      value={honorarioForm.descripcion}
                      onChange={(e) => setHonorarioForm({ ...honorarioForm, descripcion: e.target.value })}
                      placeholder="Ej: Honorarios por representación"
                    />
                  </div>
                  <Button type="submit" className="w-full" disabled={loadingHonorario}>
                    {loadingHonorario && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Guardar honorarios
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card className="table-shell">
              <CardHeader className="border-b border-border/60">
                <CardTitle>Honorarios registrados</CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Expediente</TableHead>
                      <TableHead>Cliente</TableHead>
                      <TableHead>Monto</TableHead>
                      <TableHead>Modalidad</TableHead>
                      <TableHead>Cuotas</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {honorarios.map((h) => (
                      <TableRow key={h.id}>
                        <TableCell className="font-medium">{h.expedienteNumero}</TableCell>
                        <TableCell>{h.clienteNombre}</TableCell>
                        <TableCell>${Number(h.montoTotal).toLocaleString('es-AR')}</TableCell>
                        <TableCell><Badge variant="outline">{h.modalidad}</Badge></TableCell>
                        <TableCell>{h.cuotas || 1}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="cuotas">
          <Card className="table-shell">
            <CardHeader className="border-b border-border/60">
              <CardTitle>Control de Cuotas</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expediente</TableHead>
                    <TableHead>Cuota N°</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Vencimiento</TableHead>
                    <TableHead>Estado</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Acciones</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expedientes.flatMap((exp) =>
                    (exp.cuotas || []).map((c: any) => (
                      <TableRow key={c.id}>
                        <TableCell>{exp.numero}</TableCell>
                        <TableCell>{c.numero}</TableCell>
                        <TableCell>${Number(c.monto).toLocaleString('es-AR')}</TableCell>
                        <TableCell>{new Date(c.fechaVencimiento).toLocaleDateString('es-AR')}</TableCell>
                        <TableCell>
                          <Badge variant={c.estado === 'PAGADA' ? 'default' : c.estado === 'VENCIDA' ? 'destructive' : 'outline'}>
                            {c.estado}
                          </Badge>
                        </TableCell>
                        <TableCell>{c.metodoPago || '-'}</TableCell>
                        <TableCell>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={c.estado === 'PAGADA'}
                            onClick={() => openPagoCuota(exp, c)}
                          >
                            Registrar pago
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pagos">
          <Card className="table-shell">
            <CardHeader className="border-b border-border/60">
              <CardTitle>Historial de Pagos</CardTitle>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expediente</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Método</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expedientes.flatMap((exp) =>
                    (exp.pagos || []).map((p: any) => (
                      <TableRow key={p.id}>
                        <TableCell>{exp.numero}</TableCell>
                        <TableCell>${Number(p.monto).toLocaleString('es-AR')}</TableCell>
                        <TableCell><Badge variant="outline">{p.metodo}</Badge></TableCell>
                        <TableCell>{new Date(p.fecha).toLocaleDateString('es-AR')}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gastos">
          <Card className="table-shell">
            <CardHeader className="flex flex-row items-center justify-between border-b border-border/60">
              <CardTitle>Gastos del Estudio</CardTitle>
              <Button onClick={() => setGastoOpen(true)}>Registrar gasto</Button>
            </CardHeader>
            <CardContent className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expediente</TableHead>
                    <TableHead>Concepto</TableHead>
                    <TableHead>Tipo</TableHead>
                    <TableHead>Monto</TableHead>
                    <TableHead>Fecha</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {expedientes.flatMap((exp) =>
                    (exp.gastos || []).map((g: any) => (
                      <TableRow key={g.id}>
                        <TableCell>{exp.numero}</TableCell>
                        <TableCell>{g.concepto}</TableCell>
                        <TableCell><Badge variant="outline">{g.tipo}</Badge></TableCell>
                        <TableCell>${Number(g.monto).toLocaleString('es-AR')}</TableCell>
                        <TableCell>{new Date(g.fecha).toLocaleDateString('es-AR')}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Dialog open={pagoOpen} onOpenChange={setPagoOpen}>
        <DialogContent className="max-w-lg" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Registrar pago de cuota</DialogTitle>
            <DialogDescription>Expediente {pagoForm.expedienteNumero}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePagarCuota} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Monto</Label>
                <Input type="number" min="0" value={pagoForm.monto}
                  onChange={(e) => setPagoForm({ ...pagoForm, monto: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Método de pago</Label>
                <Select value={pagoForm.metodoPago} onValueChange={(v) => setPagoForm({ ...pagoForm, metodoPago: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['EFECTIVO', 'TRANSFERENCIA', 'TARJETA', 'CHEQUE', 'MERCADOPAGO'].map((m) => (
                      <SelectItem key={m} value={m}>{m}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Comprobante</Label>
              <Input value={pagoForm.comprobante}
                onChange={(e) => setPagoForm({ ...pagoForm, comprobante: e.target.value })}
                placeholder="Nro o referencia" />
            </div>
            <div className="space-y-2">
              <Label>Observaciones</Label>
              <Textarea value={pagoForm.observaciones}
                onChange={(e) => setPagoForm({ ...pagoForm, observaciones: e.target.value })}
                placeholder="Notas del pago" rows={3} />
            </div>
            <Button type="submit" className="w-full" disabled={pagoLoading}>
              {pagoLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Registrar pago
            </Button>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={gastoOpen} onOpenChange={setGastoOpen}>
        <DialogContent className="max-w-lg" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Registrar gasto</DialogTitle>
            <DialogDescription>Asocie el gasto a un expediente</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleGastoSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Expediente</Label>
              <Select value={gastoForm.expedienteId} onValueChange={(v) => setGastoForm({ ...gastoForm, expedienteId: v })} required>
                <SelectTrigger><SelectValue placeholder="Seleccionar expediente" /></SelectTrigger>
                <SelectContent>
                  {expedientesOrdenados.map((exp) => (
                    <SelectItem key={exp.id} value={exp.id}>
                      {exp.numero} — {exp.cliente?.nombre} {exp.cliente?.apellido}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Concepto</Label>
                <Input value={gastoForm.concepto} onChange={(e) => setGastoForm({ ...gastoForm, concepto: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Monto</Label>
                <Input type="number" min="0" value={gastoForm.monto} onChange={(e) => setGastoForm({ ...gastoForm, monto: e.target.value })} required />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Tipo</Label>
              <Select value={gastoForm.tipo} onValueChange={(v) => setGastoForm({ ...gastoForm, tipo: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['TASA_JUSTICIA', 'PERICIA', 'BONO', 'MOVILIDAD', 'SELLADO', 'IMPUESTO', 'EXTRAORDINARIO'].map((t) => (
                    <SelectItem key={t} value={t}>{t.replace(/_/g, ' ')}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Observaciones</Label>
              <Textarea value={gastoForm.observaciones} onChange={(e) => setGastoForm({ ...gastoForm, observaciones: e.target.value })} rows={3} />
            </div>
            <Button type="submit" className="w-full" disabled={gastoLoading}>
              {gastoLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar gasto
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
