'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/authStore';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import {
  LayoutDashboard, Users, FolderOpen, DollarSign, Calendar, FileText, Settings, LogOut, Scale, Moon, Sun, Bell, Shield,
} from 'lucide-react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

const navItems = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, section: 'Resumen' },
  { href: '/clientes', label: 'Clientes', icon: Users, section: 'Gestión' },
  { href: '/expedientes', label: 'Expedientes', icon: FolderOpen, section: 'Gestión' },
  { href: '/finanzas', label: 'Finanzas', icon: DollarSign, section: 'Gestión' },
  { href: '/calendario', label: 'Calendario', icon: Calendar, section: 'Operación' },
  { href: '/documentos', label: 'Documentos', icon: FileText, section: 'Operación' },
  { href: '/notificaciones', label: 'Notificaciones', icon: Bell, section: 'Operación' },
  { href: '/usuarios', label: 'Abogados', icon: Shield, section: 'Estudio' },
  { href: '/configuracion', label: 'Configuración', icon: Settings, section: 'Estudio' },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, logout } = useAuthStore();
  const { theme, setTheme } = useTheme();
  const [hasHydrated, setHasHydrated] = useState(false);

  useEffect(() => {
    const unsub = useAuthStore.persist.onFinishHydration(() => setHasHydrated(true));
    if (useAuthStore.persist.hasHydrated()) setHasHydrated(true);
    return unsub;
  }, []);

  useEffect(() => {
    if (!hasHydrated) return;
    const token = localStorage.getItem('accessToken');
    if (!token) {
      logout();
      router.push('/login');
    }
  }, [hasHydrated, logout, router]);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const currentPage = navItems.find((item) => pathname === item.href);

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="dashboard-sidebar hidden w-[17.5rem] shrink-0 flex-col border-r border-border/70 md:flex">
        <div className="flex h-20 items-center gap-3 border-b border-border/60 px-6">
          <div className="brand-mark h-11 w-11">
            <Scale className="h-5 w-5" strokeWidth={1.7} />
          </div>
          <div>
            <p className="font-display text-[0.92rem] font-semibold tracking-[-0.02em]">Estudio Jurídico</p>
            <p className="text-xs font-medium text-muted-foreground">San Juan</p>
          </div>
        </div>
        <div className="mx-4 mt-5 rounded-xl border border-border/70 bg-muted/50 px-3.5 py-3">
          <div className="flex items-center justify-between">
            <span className="text-[0.65rem] font-bold uppercase tracking-[0.14em] text-muted-foreground">Estudio activo</span>
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
          </div>
          <p className="mt-1.5 truncate text-sm font-semibold">Administración general</p>
        </div>
        <nav className="flex-1 overflow-y-auto px-3 py-5">
          {navItems.map((item, index) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <div key={item.href} className="mb-1">
                {(index === 0 || navItems[index - 1].section !== item.section) && (
                  <p className="mb-2 mt-4 px-3 text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground first:mt-0">
                    {item.section}
                  </p>
                )}
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'group relative flex min-h-11 items-center gap-3 rounded-xl px-3.5 text-sm font-semibold transition-all duration-200',
                    active
                      ? 'bg-primary/10 text-primary shadow-sm'
                      : 'text-muted-foreground hover:-translate-y-px hover:bg-muted hover:text-foreground'
                  )}
                >
                  <span className={cn(
                    'flex h-8 w-8 items-center justify-center rounded-lg transition-colors',
                    active ? 'bg-primary text-primary-foreground' : 'bg-muted/80 text-muted-foreground group-hover:bg-card group-hover:text-foreground'
                  )}>
                    <Icon className="h-[1.05rem] w-[1.05rem]" strokeWidth={1.8} />
                  </span>
                  <span>{item.label}</span>
                  {active && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary" />}
                </Link>
              </div>
            );
          })}
        </nav>
        <div className="border-t border-border/70 p-4">
          <div className="flex items-center gap-3 rounded-xl bg-muted/50 p-2.5">
            <Avatar className="h-10 w-10 border border-border/70">
              <AvatarFallback>
                {user?.nombre?.[0]}{user?.apellido?.[0]}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="truncate text-sm font-semibold">{user?.nombre} {user?.apellido}</p>
              <p className="truncate text-xs text-muted-foreground">{user?.rol || 'Socio administrador'}</p>
            </div>
            <Button variant="ghost" size="icon" aria-label="Cerrar sesión" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        <header className="dashboard-header flex min-h-16 items-center justify-between border-b border-border/70 bg-card px-4 md:min-h-20 md:px-8">
          <div className="flex items-center gap-3">
            <div className="brand-mark h-9 w-9 md:hidden">
              <Scale className="h-4 w-4" strokeWidth={1.7} />
            </div>
            <div>
              <p className="hidden text-[0.65rem] font-bold uppercase tracking-[0.16em] text-muted-foreground md:block">Panel de control</p>
              <p className="font-display text-sm font-semibold md:mt-1">{currentPage?.label || 'Estudio Jurídico San Juan'}</p>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-1.5 md:gap-3">
            <Button
              variant="ghost"
              size="icon"
              aria-label="Cambiar tema"
              className="text-muted-foreground hover:text-foreground"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </Button>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Avatar className="h-10 w-10 cursor-pointer border border-border/70 transition-transform hover:scale-105">
                  <AvatarFallback>{user?.nombre?.[0]}{user?.apellido?.[0]}</AvatarFallback>
                </Avatar>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuLabel>Mi Cuenta</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => router.push('/configuracion')}>Configuración</DropdownMenuItem>
                <DropdownMenuItem onClick={handleLogout}>Cerrar sesión</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>
        <main className="app-main flex-1 overflow-auto p-4 pb-24 md:p-8 md:pb-8">{children}</main>
        <nav className="mobile-nav fixed inset-x-0 bottom-0 z-40 overflow-x-auto border-t border-border/70 bg-card p-2 md:hidden">
          <div className="flex min-w-max items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-w-[4.5rem] flex-1 flex-col items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[0.64rem] font-semibold transition-colors',
                    active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-muted hover:text-foreground'
                  )}
                >
                  <Icon className="h-4 w-4" strokeWidth={1.8} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>
      </div>
    </div>
  );
}
