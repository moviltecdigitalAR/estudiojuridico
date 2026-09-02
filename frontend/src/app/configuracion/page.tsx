'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { useTheme } from 'next-themes';

export default function ConfiguracionPage() {
  const { theme, setTheme } = useTheme();

  return (
    <div className="page-shell space-y-7">
      <div className="page-header">
        <span className="eyebrow">Preferencias</span>
        <h1 className="font-display text-3xl font-semibold tracking-tight">Configuración</h1>
        <p className="text-muted-foreground">Preferencias del sistema</p>
      </div>
      <Card>
        <CardHeader className="border-b border-border/60">
          <CardTitle>Apariencia</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Modo Oscuro</Label>
              <p className="text-sm text-muted-foreground">Alternar entre tema claro y oscuro</p>
            </div>
            <Switch checked={theme === 'dark'} onCheckedChange={(v) => setTheme(v ? 'dark' : 'light')} />
          </div>
          <Separator />
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Notificaciones por Email</Label>
              <p className="text-sm text-muted-foreground">Recibir alertas de vencimientos</p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
