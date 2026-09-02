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
import { Plus, Shield, UserCheck, UserX } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const ROLES = ['SOCIO', 'ABOGADO', 'PROCURADOR', 'ADMINISTRATIVO', 'CONTADOR'];

export default function UsuariosPage() {
  const { user } = useAuthStore();
  const [items, setItems] = useState<any[]>([]);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: '', password: '', nombre: '', apellido: '', rol: 'ABOGADO', telefono: '', permisos: '[]' });

  const canManage = user?.rol === 'SOCIO' || user?.rol === 'SUPER_ADMIN';

  const fetch = () => api.get('/users').then((r) => setItems(r.data));

  useEffect(() => { fetch(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const payload: any = {};
      Object.entries(form).forEach(([k, v]) => {
        if (v !== '' && v !== null && v !== undefined) payload[k] = v;
      });
      await api.post('/users', payload);
      setOpen(false);
      setForm({ email: '', password: '', nombre: '', apellido: '', rol: 'ABOGADO', telefono: '', permisos: '[]' });
      fetch();
    } catch (err: any) {
      const msg = err.response?.data?.message;
      alert('Error: ' + (Array.isArray(msg) ? msg.join(', ') : msg || err.message));
    }
  };

  const toggleActivo = async (id: string, activo: boolean) => {
    await api.patch(`/users/${id}`, { activo: !activo });
    fetch();
  };

  return (
    <div className="page-shell space-y-7">
      <div className="page-header flex items-end justify-between gap-4">
        <div>
          <span className="eyebrow">Estructura del estudio</span>
          <h1 className="font-display text-3xl font-semibold tracking-tight">Abogados y Personal</h1>
          <p className="text-muted-foreground">Gestión del equipo del estudio</p>
        </div>
        {canManage && (
          <Button onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" />Nuevo Usuario</Button>
        )}
      </div>

      <Card className="table-shell">
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nombre</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Rol</TableHead>
                <TableHead>Teléfono</TableHead>
                <TableHead>Estado</TableHead>
                {canManage && <TableHead>Acciones</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((u) => (
                <TableRow key={u.id}>
                  <TableCell className="font-medium">{u.nombre} {u.apellido}</TableCell>
                  <TableCell>{u.email}</TableCell>
                  <TableCell><Badge variant="outline">{u.rol}</Badge></TableCell>
                  <TableCell>{u.telefono || '-'}</TableCell>
                  <TableCell>
                    {u.activo ? (
                      <Badge className="gap-1"><UserCheck className="h-3 w-3" />Activo</Badge>
                    ) : (
                      <Badge variant="secondary" className="gap-1"><UserX className="h-3 w-3" />Inactivo</Badge>
                    )}
                  </TableCell>
                  {canManage && (
                    <TableCell>
                      <Button variant="ghost" size="sm" onClick={() => toggleActivo(u.id, u.activo)}>
                        {u.activo ? 'Desactivar' : 'Activar'}
                      </Button>
                    </TableCell>
                  )}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {canManage && (
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Nuevo Usuario</DialogTitle>
              <DialogDescription>Dar de alta un abogado o personal del estudio</DialogDescription>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Nombre</Label>
                  <Input value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} required />
                </div>
                <div className="space-y-2">
                  <Label>Apellido</Label>
                  <Input value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} required />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
              </div>
              <div className="space-y-2">
                <Label>Contraseña</Label>
                <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label>Rol</Label>
                  <Select value={form.rol} onValueChange={(v) => setForm({ ...form, rol: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {ROLES.map((r) => <SelectItem key={r} value={r}>{r}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Teléfono</Label>
                  <Input value={form.telefono} onChange={(e) => setForm({ ...form, telefono: e.target.value })} />
                </div>
              </div>
              <Button type="submit" className="w-full">Crear Usuario</Button>
            </form>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
