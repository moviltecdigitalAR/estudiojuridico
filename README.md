# Estudio Jurídico San Juan - Sistema de Gestión Jurídica Enterprise

Sistema de gestión integral para Estudio Jurídico San Juan.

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

Por seguridad, el login está restringido a un único usuario administrador:

- Email: `socio@perezasociados.com`
- Contraseña: `password123`

Cualquier otro intento de login muestra "Usuario bloqueado".

## Arquitectura

```
estudiojuridico/
├── backend/         # NestJS API (Prisma + SQLite local / PostgreSQL en Netlify)
├── frontend/        # Next.js App
└── docker-compose.yml
```

## Deploy en Netlify

El proyecto se despliega como **dos sitios Netlify separados** dentro del mismo repositorio:

### 1. Backend (API + Netlify Database)

1. En Netlify: **Add new site → Import from Git** → seleccionar este repositorio.
2. **Base directory:** `backend`
3. Build command y funciones ya están definidos en `backend/netlify.toml`.
4. Ir a **Project → Database** y habilitar **Netlify Database** (Postgres/Neon). Esto inyecta automáticamente `NETLIFY_DB_URL` en builds y funciones — no hace falta pegar ningún connection string a mano.
5. Configurar variables de entorno del site: `JWT_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL` (URL del sitio frontend, se completa después del paso 2).
6. Deploy. El build ejecuta `prepare-production.js` (cambia el datasource a PostgreSQL y toma `NETLIFY_DB_URL`), sincroniza el esquema con `prisma db push` y compila con `nest build`.
7. Copiar la URL del sitio backend (ej. `https://estudiojuridico-api.netlify.app`).

### 2. Frontend

1. **Add new site → Import from Git** → mismo repositorio.
2. **Base directory:** `frontend`
3. Variable de entorno: `NEXT_PUBLIC_API_URL` = URL del sitio backend del paso anterior.
4. Deploy (usa `@netlify/plugin-nextjs`, detectado automáticamente).
5. Volver al site del backend y actualizar `FRONTEND_URL` con la URL final del frontend, luego re-deploy el backend para que CORS quede correcto.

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

Privado - Estudio Jurídico San Juan
