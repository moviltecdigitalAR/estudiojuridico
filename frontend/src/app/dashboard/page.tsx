'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import api from '@/lib/api';
import {
  Briefcase, Users, DollarSign, TrendingUp, AlertTriangle, Bell, CreditCard, FileText,
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell,
} from 'recharts';
import { useAuthStore } from '@/store/authStore';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444'];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<any>(null);
  const [notificaciones, setNotificaciones] = useState<any[]>([]);
  const [expedientes, setExpedientes] = useState<any[]>([]);
  const [clientesMorosos, setClientesMorosos] = useState<any[]>([]);

  useEffect(() => {
    api.get('/finanzas/resumen/estudio').then((r) => setStats(r.data));
    api.get('/expedientes').then((r) => setExpedientes(r.data.slice(0, 5)));
    api.get('/notificaciones/mis-notificaciones').then((r) => setNotificaciones(r.data.slice(0, 5)));
    api.get('/clientes').then((r) => setClientesMorosos(r.data.filter((c: any) => c.moroso).slice(0, 3)));
  }, []);

  const chartData = stats
    ? [
        { name: 'Cobrado', value: stats.totalCobrado },
        { name: 'Pendiente', value: stats.saldoPendiente },
        { name: 'Gastos', value: stats.totalGastos },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground">Bienvenido, {user?.nombre} {user?.apellido}</p>
        </div>
        {notificaciones.filter((n) => !n.leida).length > 0 && (
          <Button variant="outline" size="sm" className="gap-2">
            <Bell className="h-4 w-4" />
            {notificaciones.filter((n) => !n.leida).length} alertas
          </Button>
        )}
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expedientes Activos</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalExpedientes || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Cobrado</CardTitle>
            <DollarSign className="h-4 w-4 text-emerald-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.totalCobrado?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Saldo Pendiente</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.saldoPendiente?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Rentabilidad</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${stats?.rentabilidad?.toLocaleString('es-AR') || 0}</div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Cuotas Pendientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Vencidas</span>
              <Badge variant="destructive">{stats?.cuotasVencidas || 0}</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Pendientes</span>
              <Badge variant="outline">{stats?.cuotasPendientes || 0}</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Clientes Morosos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {clientesMorosos.map((c) => (
                <div key={c.id} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-destructive" />
                  <span>{c.nombre} {c.apellido}</span>
                </div>
              ))}
              {clientesMorosos.length === 0 && <p className="text-sm text-muted-foreground">Sin clientes morosos</p>}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Alertas Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notificaciones.map((n) => (
                <div key={n.id} className={`text-sm border-l-2 pl-2 ${n.leida ? 'border-muted' : 'border-primary'}`}>
                  <p className="font-medium">{n.titulo}</p>
                  <p className="text-xs text-muted-foreground">{n.mensaje}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Distribución Financiera</CardTitle>
          </CardHeader>
          <CardContent className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%" outerRadius={100} dataKey="value" label>
                  {chartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value: number) => `$${value.toLocaleString('es-AR')}`} />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Expedientes Recientes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {expedientes.map((exp: any) => (
                <div key={exp.id} className="flex items-center justify-between border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{exp.caratula}</p>
                    <p className="text-sm text-muted-foreground">{exp.numero} — {exp.fuero}</p>
                  </div>
                  <Badge variant={exp.estado === 'ACTIVO' ? 'default' : 'secondary'}>{exp.estado}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
