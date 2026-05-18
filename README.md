# LexFlow - Sistema de Gestión Jurídica Enterprise

SaaS LegalTech moderno para estudios jurídicos y abogados independientes de Argentina y Latinoamérica.

## Stack Tecnológico

- **Frontend:** Next.js 14 + React + TypeScript + TailwindCSS + shadcn/ui + Recharts
- **Backend:** NestJS + TypeScript + Prisma + PostgreSQL
- **Autenticación:** JWT + Refresh Tokens + Roles granulares
- **Infraestructura:** Docker + Docker Compose

## Módulos Principales

1. Dashboard Inteligente con KPIs y gráficos
2. Gestión de Clientes (Personas Físicas y Empresas)
3. Gestión de Expedientes con Timeline
4. Gestión Financiera (Honorarios, Pagos Parciales, Gastos, Rentabilidad)
5. Agenda Jurídica y Recordatorios
6. Gestión Documental
7. Auditoría Completa
8. Roles y Permisos (Super Admin, Socio, Abogado, Administrativo, Contador, Cliente)

## Inicio Rápido

### Requisitos

- Docker Desktop
- Node.js 20+

### Pasos

1. Copiar variables de entorno:
   ```bash
   cp .env.example .env
   ```

2. Iniciar base de datos:
   ```bash
   docker-compose up -d
   ```

3. Instalar dependencias:
   ```bash
   npm install
   ```

4. Generar Prisma client y migrar:
   ```bash
   npm run db:generate
   npm run db:migrate
   ```

5. Sembrar datos demo:
   ```bash
   npm run db:seed
   ```

6. Iniciar desarrollo:
   ```bash
   npm run dev
   ```

7. Abrir en navegador:
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:4000
   - Swagger Docs: http://localhost:4000/api/docs

### Credenciales Demo

- Email: `admin@lexflow.com`
- Contraseña: `password123`

## Arquitectura

```
lexflow-monorepo/
├── backend/         # NestJS API
├── frontend/        # Next.js App
├── prisma/          # Schema y seeders
└── docker-compose.yml
```

## Scripts Disponibles

- `npm run dev` - Inicia frontend y backend en paralelo
- `npm run dev:backend` - Backend en modo watch
- `npm run dev:frontend` - Frontend Next.js dev server
- `npm run db:migrate` - Ejecuta migraciones Prisma
- `npm run db:seed` - Carga datos demo
- `npm run db:generate` - Genera Prisma Client

## Variables de Entorno

Ver `.env.example` para la lista completa de variables requeridas.

## Licencia

Privado - LexFlow Systems
