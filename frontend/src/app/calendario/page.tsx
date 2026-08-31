'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CalendarDays, Clock } from 'lucide-react';

export default function CalendarioPage() {
  return (
    <div className="page-shell space-y-7">
      <div className="page-header">
        <span className="eyebrow">Organización del estudio</span>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Agenda Jurídica</h1>
        <p className="text-muted-foreground">Calendario de audiencias, vencimientos y recordatorios</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Próxima Audiencia</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">Audiencia de prueba</div>
            <p className="text-sm text-muted-foreground">EXP-2024-001 — 15/06/2024 10:00</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Vencimiento Próximo</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">Plazo pericia</div>
            <p className="text-sm text-muted-foreground">EXP-2024-002 — 30/05/2024</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recordatorios</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold">2 pendientes</div>
            <p className="text-sm text-muted-foreground">Esta semana</p>
          </CardContent>
        </Card>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Calendario</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-96 border-2 border-dashed rounded-lg">
            <p className="text-muted-foreground">Integración con calendario próximamente</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
