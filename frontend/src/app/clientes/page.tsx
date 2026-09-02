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
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import api from '@/lib/api';
import { Plus, Search, AlertTriangle, Loader2 } from 'lucide-react';

export default function ClientesPage() {
  const { addToast } = useToast();
  const [clientes, setClientes] = useState<any[]>([]);
  const [busqueda, setBusqueda] = useState('');
  const [open, setOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ tipo: 'PERSONA_FISICA', nombre: '', apellido: '', razonSocial: '', dni: '', cuit: '', telefono: '', email: '', direccion: '', ciudad: '', provincia: '', prioridad: 'MEDIA', observaciones: '', notasInternas: '' });

  const fetchClientes = () => api.get('/clientes').then((r) => setClientes(r.data));

  useEffect(() => { fetchClientes(); }, []);

  const resetForm = () => setForm({ tipo: 'PERSONA_FISICA', nombre: '', apellido: '', razonSocial: '', dni: '', cuit: '', telefono: '', email: '', direccion: '', ciudad: '', provincia: '', prioridad: 'MEDIA', observaciones: '', notasInternas: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload: any = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) payload[k] = v;
      });
      await api.post('/clientes', payload);
      setOpen(false);
      resetForm();
      fetchClientes();
      addToast({ title: 'Cliente creado', description: 'El cliente se guardó correctamente.' });
    } catch (err: any) {
      const msg = err.response?.data?.message;
      addToast({
        title: 'Error al crear cliente',
        description: Array.isArray(msg) ? msg.join(', ') : msg || err.message,
        variant: 'destructive',
      });
    } finally {
      setSaving(false);
    }
  };

  const filtrados = clientes.filter((c) =>
    c.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.apellido?.toLowerCase().includes(busqueda.toLowerCase()) ||
    c.cuit?.includes(busqueda)
  );

  return (
    <div className="page-shell space-y-7">
      <div className="page-header flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Relaciones del estudio</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Clientes</h1>
          <p className="text-muted-foreground">Gestión de clientes y empresas</p>
        </div>
        <Button onClick={() => setOpen(true)}>
          <Plus className="mr-2 h-4 w-4" /> Nuevo Cliente
        </Button>
      </div>

      <Card className="table-shell">
        <CardHeader className="border-b border-border/60">
          <div className="flex items-center gap-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input placeholder="Buscar por nombre, apellido o CUIT..." value={busqueda} onChange={(e) => setBusqueda(e.target.value)} className="max-w-sm" />
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Tipo</TableHead>
                <TableHead>CUIT/DNI</TableHead>
                <TableHead>Contacto</TableHead>
                <TableHead>Prioridad</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Expedientes</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtrados.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-medium">
                    {c.nombre} {c.apellido}
                    {c.razonSocial && <div className="text-xs text-muted-foreground">{c.razonSocial}</div>}
                  </TableCell>
                  <TableCell><Badge variant="outline">{c.tipo === 'PERSONA_FISICA' ? 'Persona' : 'Empresa'}</Badge></TableCell>
                  <TableCell>{c.cuit || c.dni}</TableCell>
                  <TableCell>
                    <div className="text-sm">{c.email}</div>
                    <div className="text-xs text-muted-foreground">{c.telefono}</div>
                  </TableCell>
                  <TableCell><Badge variant={c.prioridad === 'ALTA' ? 'destructive' : c.prioridad === 'MEDIA' ? 'default' : 'secondary'}>{c.prioridad}</Badge></TableCell>
                  <TableCell>
                    {c.moroso ? (
                      <Badge variant="destructive" className="gap-1"><AlertTriangle className="h-3 w-3" />Moroso</Badge>
                    ) : (
                      <Badge variant="outline">{c.estado}</Badge>
                    )}
                  </TableCell>
                  <TableCell>{c._count?.expedientes || 0}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg" onPointerDownOutside={(e) => e.preventDefault()}>
          <DialogHeader>
            <DialogTitle>Nuevo Cliente</DialogTitle>
            <DialogDescription>Complete los datos del cliente</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Tipo</Label>
              <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })} required>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="PERSONA_FISICA">Persona Física</SelectItem>
                  <SelectItem value="EMPRESA">Empresa</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Nombre</Label>
                <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Apellido</Label>
                <Input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Razón Social</Label>
              <Input value={form.razonSocial} onChange={(e) => setForm({ ...form, razonSocial: e.target.value })} />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>DNI</Label>
                <Input value={form.dni} onChange={(e) => setForm({ ...form, dni: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>CUIT</Label>
                <Input value={form.cuit} onChange={(e) => setForm({ ...form, cuit: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Teléfono</Label>
                <Input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Ciudad</Label>
                <Input value={form.ciudad} onChange={(e) => setForm({ ...form, ciudad: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Provincia</Label>
                <Input value={form.provincia} onChange={(e) => setForm({ ...form, provincia: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Dirección</Label>
              <Input value={form.direccion} onChange={(e) => setForm({ ...form, direccion: e.target.value })} />
            </div>
            <div className="space-y-2">
              <Label>Prioridad</Label>
              <Select value={form.prioridad} onValueChange={(v) => setForm({ ...form, prioridad: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {['BAJA', 'MEDIA', 'ALTA'].map((p) => <SelectItem key={p} value={p}>{p}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Observaciones</Label>
              <Textarea value={form.observaciones} onChange={(e) => setForm({ ...form, observaciones: e.target.value })} rows={3} />
            </div>
            <Button type="submit" className="w-full" disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Guardar Cliente
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
