'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useAuthStore } from '@/store/authStore';
import api from '@/lib/api';
import { ArrowUpRight, Check, Loader2, LockKeyhole, Scale } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { setAuth } = useAuthStore();
  const [email, setEmail] = useState('socio@perezasociados.com');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const EMAIL_PERMITIDO = 'socio@perezasociados.com';
    const PASSWORD_PERMITIDO = 'password123';

    if (email !== EMAIL_PERMITIDO || password !== PASSWORD_PERMITIDO) {
      setError('Usuario bloqueado. Solo el administrador puede ingresar.');
      setLoading(false);
      return;
    }

    try {
      const { data } = await api.post('/auth/login', { email, password });
      setAuth(data.user, data.accessToken);
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Error al iniciar sesión');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-shell min-h-screen lg:grid lg:grid-cols-[1.05fr_0.95fr]">
      <section className="login-aside hidden min-h-screen flex-col justify-between p-12 lg:flex xl:p-16">
        <div className="relative z-10 flex items-center gap-3">
          <div className="brand-mark h-11 w-11 border-white/15 bg-white/10 text-gold">
            <Scale className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-display text-sm font-semibold tracking-[-0.02em]">Estudio Jurídico</p>
            <p className="text-xs text-white/55">San Juan</p>
          </div>
        </div>

        <div className="relative z-10 max-w-xl">
          <span className="mb-5 block text-[0.68rem] font-bold uppercase tracking-[0.2em] text-gold">
            Gestión con criterio
          </span>
          <h1 className="max-w-lg font-display text-4xl font-semibold leading-[1.08] tracking-[-0.04em] text-white xl:text-6xl">
            Claridad para cada decisión del estudio.
          </h1>
          <p className="mt-6 max-w-md text-base leading-7 text-white/65">
            Expedientes, clientes y finanzas organizados en una operación jurídica más precisa.
          </p>
          <div className="mt-10 grid gap-4 sm:grid-cols-2">
            {['Trazabilidad de cada movimiento', 'Control financiero por expediente', 'Agenda y vencimientos visibles', 'Información centralizada y segura'].map((item) => (
              <div key={item} className="login-feature flex items-center gap-2.5 text-sm text-white/75">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-gold/35 bg-gold/10 text-gold">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.2} />
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-white/40">
          <span>Plataforma privada del estudio</span>
          <span className="flex items-center gap-1.5"><LockKeyhole className="h-3.5 w-3.5" /> Acceso protegido</span>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-5 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="brand-mark h-11 w-11">
              <Scale className="h-5 w-5" strokeWidth={1.7} />
            </div>
            <div>
              <p className="font-display text-sm font-semibold">Estudio Jurídico</p>
              <p className="text-xs text-muted-foreground">San Juan</p>
            </div>
          </div>
          <div className="mb-8">
            <span className="eyebrow">Acceso privado</span>
            <h2 className="font-display text-3xl font-semibold tracking-[-0.04em]">Bienvenido de nuevo</h2>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">
              Ingresá para continuar con la gestión diaria de tu estudio.
            </p>
          </div>
          <Card className="login-card">
            <CardHeader className="border-b border-border/60 pb-5">
              <CardTitle className="text-lg">Iniciar sesión</CardTitle>
              <CardDescription>Usá las credenciales autorizadas del estudio.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6">
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Contraseña</Label>
                  <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                </div>
                {error && (
                  <div className="rounded-lg border border-destructive/25 bg-destructive/10 px-3.5 py-3 text-sm leading-5 text-destructive">
                    {error}
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Iniciar sesión
                  {!loading && <ArrowUpRight className="ml-2 h-4 w-4" />}
                </Button>
              </form>
            </CardContent>
          </Card>
          <p className="mt-5 text-center text-xs text-muted-foreground">
            Acceso demo: socio@perezasociados.com / password123
          </p>
        </div>
      </section>
    </main>
  );
}
