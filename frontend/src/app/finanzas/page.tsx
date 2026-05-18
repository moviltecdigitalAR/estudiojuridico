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
import api from '@/lib/api';
import { DollarSign, TrendingUp, ArrowDownRight, ArrowUpRight, CreditCard } from 'lucide-react';

export default function FinanzasPage() {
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

  useEffect(() => {
    api.get('/finanzas/resumen/estudio').then((r) => setResumen(r.data));
    api.get('/expedientes').then((r) => setExpedientes(r.data));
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
      const r = await api.get('/expedientes');
      setExpedientes(r.data);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      alert('Error al registrar honorarios: ' + (Array.isArray(msg) ? msg.join(', ') : msg || err.message));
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
      const r = await api.get('/expedientes');
      setExpedientes(r.data);
    } catch (err: any) {
      const msg = err.response?.data?.message;
      alert('Error al pagar cuota: ' + (Array.isArray(msg) ? msg.join(', ') : msg || err.message));
    } finally {
      setPagoLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Finanzas</h1>
        <p className="text-muted-foreground">Control de honorarios, pagos, gastos y rentabilidad</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Pactado</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.totalPactado?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cobrado</CardTitle>
            <ArrowUpRight className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.totalCobrado?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Pendiente</CardTitle>
            <ArrowDownRight className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${resumen?.saldoPendiente?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card>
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
          <Card>
            <CardHeader>
              <CardTitle>Rentabilidad por Expediente</CardTitle>
            </CardHeader>
            <CardContent>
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
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader>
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
                  <div className="grid grid-cols-2 gap-4">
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
                    {loadingHonorario ? 'Guardando...' : 'Guardar honorarios'}
                  </Button>
                </form>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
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
          <Card>
            <CardHeader>
              <CardTitle>Control de Cuotas</CardTitle>
            </CardHeader>
            <CardContent>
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
          <Card>
            <CardHeader>
              <CardTitle>Historial de Pagos</CardTitle>
            </CardHeader>
            <CardContent>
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
          <Card>
            <CardHeader>
              <CardTitle>Gastos del Estudio</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Expediente</TableHead>
                    <TableHead>Concepto</TableHead>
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
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Registrar pago de cuota</DialogTitle>
            <DialogDescription>Expediente {pagoForm.expedienteNumero}</DialogDescription>
          </DialogHeader>
          <form onSubmit={handlePagarCuota} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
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
              <Input value={pagoForm.observaciones}
                onChange={(e) => setPagoForm({ ...pagoForm, observaciones: e.target.value })}
                placeholder="Notas del pago" />
            </div>
            <Button type="submit" className="w-full" disabled={pagoLoading}>
              {pagoLoading ? 'Guardando...' : 'Registrar pago'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
