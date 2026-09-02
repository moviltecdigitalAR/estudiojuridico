'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import api from '@/lib/api';
import { Bell, Check, Trash2, Plus } from 'lucide-react';

export default function NotificacionesPage() {
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ titulo: '', mensaje: '', tipo: 'GENERAL', prioridad: 'MEDIA', fechaVencimiento: '' });

  const fetch = () => api.get('/notificaciones/mis-notificaciones').then((r) => setItems(r.data));

  useEffect(() => { fetch(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await api.post('/notificaciones', { ...form, fecha: new Date(), fechaVencimiento: form.fechaVencimiento ? new Date(form.fechaVencimiento) : null });
    setOpen(false);
    setForm({ titulo: '', mensaje: '', tipo: 'GENERAL', prioridad: 'MEDIA', fechaVencimiento: '' });
    fetch();
  };

  const marcarLeida = async (id: string) => {
    await api.patch(`/notificaciones/${id}/leida`);
    fetch();
  };

  const marcarTodas = async () => {
    await api.patch('/notificaciones/marcar-todas-leidas');
    fetch();
  };

  const eliminar = async (id: string) => {
    await api.delete(`/notificaciones/${id}`);
    fetch();
  };

  return (
    <div className="page-shell space-y-7">
      <div className="page-header flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Centro de alertas</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Notificaciones</h1>
          <p className="text-muted-foreground">Alertas y recordatorios del estudio</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <Button variant="outline" onClick={marcarTodas}><Check className="mr-2 h-4 w-4" />Marcar todas leídas</Button>
          <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" />Nueva Alerta</Button>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((n) => (
          <Card key={n.id} className={n.leida ? 'notification-card opacity-70' : 'notification-card border-l-4 border-l-primary'}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Bell className="h-4 w-4" />
                    <span className="font-medium">{n.titulo}</span>
                    <Badge variant={n.prioridad === 'ALTA' ? 'destructive' : 'outline'}>{n.prioridad}</Badge>
                    <Badge variant="secondary">{n.tipo}</Badge>
                    {!n.leida && <span className="w-2 h-2 rounded-full bg-primary"></span>}
                  </div>
                  <p className="text-sm text-muted-foreground">{n.mensaje}</p>
                  {n.expediente && <p className="text-xs text-muted-foreground">Expediente: {n.expediente.numero}</p>}
                  <p className="text-xs text-muted-foreground">{new Date(n.fecha).toLocaleString('es-AR')}</p>
                </div>
                <div className="flex items-center gap-2">
                  {!n.leida && (
                    <Button variant="ghost" size="icon" onClick={() => marcarLeida(n.id)}>
                      <Check className="h-4 w-4" />
                    </Button>
                  )}
                  <Button variant="ghost" size="icon" onClick={() => eliminar(n.id)}>
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nueva Notificación</DialogTitle>
            <DialogDescription>Crear una alerta para el estudio</DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Título</Label>
              <Input value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} required />
            </div>
            <div className="space-y-2">
              <Label>Mensaje</Label>
              <Textarea value={form.mensaje} onChange={(e) => setForm({ ...form, mensaje: e.target.value })} required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label>Tipo</Label>
                <Select value={form.tipo} onValueChange={(v) => setForm({ ...form, tipo: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {['GENERAL', 'PAGO', 'AUDIENCIA', 'VENCIMIENTO', 'CLIENTE'].map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                  </SelectContent>
                </Select>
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
            </div>
            <div className="space-y-2">
              <Label>Fecha de vencimiento (opcional)</Label>
              <Input type="datetime-local" value={form.fechaVencimiento} onChange={(e) => setForm({ ...form, fechaVencimiento: e.target.value })} />
            </div>
            <Button type="submit" className="w-full">Guardar Notificación</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
