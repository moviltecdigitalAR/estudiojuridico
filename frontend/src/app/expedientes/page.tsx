'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import {
  Table, TableBody, TableCell, TableHead, TableHeader, TableRow,
} from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { Plus, Search } from 'lucide-react';

export default function ExpedientesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [open, setOpen] = useState(false);
  const [clientes, setClientes] = useState<any[]>([]);
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [form, setForm] = useState({ numero: '', caratula: '', fuero: '', juzgado: '', secretaria: '', jurisdiccion: '', estado: 'ACTIVO', prioridad: 'MEDIA', descripcion: '', clienteId: '', abogadoId: '' });

  const fetch = () => api.get('/expedientes').then((r) => setItems(r.data));

  useEffect(() => {
    fetch();
    api.get('/clientes').then((r) => setClientes(r.data));
    api.get('/users').then((r) => setUsuarios(r.data));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) payload[k] = v;
      });
      await api.post('/expedientes', payload);
      setOpen(false);
      setForm({ numero: '', caratula: '', fuero: '', juzgado: '', secretaria: '', jurisdiccion: '', estado: 'ACTIVO', prioridad: 'MEDIA', descripcion: '', clienteId: '', abogadoId: '' });
      fetch();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      alert('Error: ' + (Array.isArray(msg) ? msg.join(', ') : msg || err.message));
    }
  };

  const filtrados = items.filter((x) =>
    x.caratula.toLowerCase().includes(busqueda.toLowerCase()) ||
    x.numero.toLowerCase().includes(busqueda.toLowerCase())
  );

  return (
    <div className="page-shell space-y-7">
      <div className="page-header flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Práctica jurídica</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Expedientes</h1>
          <p className="text-muted-foreground">Gestión de juicios y extrajudiciales</p>
        </div>
        <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" />Nuevo Expediente</Button>
      </div>

      <Card className="table-shell">
        <CardHeader className="border-b border-border/60">
          <div className="flex items-center gap-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por número o carátula..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="max-w-sm" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Número</TableHead>
                <TableHead>Carátula</TableHead>
                <TableHead>Cliente</TableHead>
                <TableHead>Abogado</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Prioridad</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((x) => (
                <TableRow key={x.id}>
                  <TableCell className="font-medium">{x.numero}</TableCell>
                  <TableCell>{x.caratula}</TableCell>
                  <TableCell>{x.cliente?.nombre} {x.cliente?.apellido} {x.cliente?.razonSocial}</TableCell>
                  <TableCell>{x.abogado?.nombre} {x.abogado?.apellido}</TableCell>
                  <TableCell><Badge variant={x.estado === 'ACTIVO' ? 'default' : 'secondary'}>{x.estado}</Badge></TableCell>
                  <TableCell><Badge variant={x.prioridad === 'ALTA' || x.prioridad === 'CRITICA' ? 'destructive' : 'outline'}>{x.prioridad}</Badge></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Nuevo Expediente</DialogTitle>
            <DialogDescription>Complete los datos del expediente</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Número</Label>
                <Input value={form.numero} onChange={(e) => setForm({ ...form, numero: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Fuero</Label>
                <Input value={form.fuero} onChange={(e) => setForm({ ...form, fuero: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Carátula</Label>
              <Input value={form.caratula} onChange={(e) => setForm({ ...form, caratula: e.target.value })} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Juzgado</Label>
                <Input value={form.juzgado} onChange={(e) => setForm({ ...form, juzgado: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Secretaría</Label>
                <Input value={form.secretaria} onChange={(e) => setForm({ ...form, secretaria: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Cliente</Label>
                <Select value={form.clienteId} onValueChange={(v) => setForm({ ...form, clienteId: v })} required>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>{c.nombre} {c.apellido} {c.razonSocial}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Abogado</Label>
                <Select value={form.abogadoId} onValueChange={(v) => setForm({ ...form, abogadoId: v })} required>
                  <SelectTrigger><SelectValue placeholder="Seleccionar" /></SelectTrigger>
                  <SelectContent>
                    {usuarios.map((u) => (
                      <SelectItem key={u.id} value={u.id}>{u.nombre} {u.apellido}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Estado</Label>
                <Select value={form.estado} onValueChange={(v) => setForm({ ...form, estado: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['ACTIVO','PENDIENTE','SUSPENDIDO','ARCHIVADO','CERRADO'].map((e) => <SelectItem key={e} value={e}>{e}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Prioridad</Label>
                <Select value={form.prioridad} onValueChange={(v) => setForm({ ...form, prioridad: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['BAJA','MEDIA','ALTA','CRITICA'].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Descripción</Label>
              <Input value={form.descripcion} onChange={(e) => setForm({ ...form, descripcion: e.target.value })} />
            </div>
            <Button type="submit" className="w-full">Guardar Expediente</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
