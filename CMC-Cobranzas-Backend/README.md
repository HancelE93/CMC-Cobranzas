<div align="center">

# CMC Cobranzas — Backend API

### API REST Empresarial para Gestión de Cobranzas, Análisis OCR de Comprobantes, Conciliación Bancaria y Reportes Auditados

<a href="https://nestjs.com/"><img src="https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS" /></a>
<a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma" /></a>
<a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" /></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
<a href="https://jestjs.io/"><img src="https://img.shields.io/badge/Jest-Testing-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest" /></a>

</div>

---

## Descripción General

Backend del sistema integral **CMC Cobranzas** de **Clear Minds Consultores**. Construido sobre **NestJS 11**, **Prisma 7** con adaptador nativo PostgreSQL, **TypeScript**, **Cloudflare R2** para almacenamiento de archivos y **ExcelJS** para generación de libros contables auditados bajo principios de **Clean Architecture**.

> [!IMPORTANT]
> **Nota sobre AWS Textract y Credenciales Corporativas:**
> En el entorno productivo interno de la empresa se utilizó **AWS Textract** para la extracción automática de datos en comprobantes bancarios (`POST /documents/analyze`). Debido a que dicha integración requiere **credenciales IAM privadas y políticas de infraestructura exclusivas de la empresa**, las credenciales de AWS Textract **no se incluyen ni ejecutan en este repositorio de portafolio/demo**; en su lugar, el frontend provee un motor OCR local basado en `Tesseract.js` para permitir pruebas inmediatas sin llaves cloud.

---

## Requisitos Previos

* **Node.js:** v22 LTS o superior
* **Gestor de paquetes:** `pnpm` (12.23+) o `npm`
* **Docker & Docker Compose:** para levantar PostgreSQL 16 en entorno local

---

## Configuración Inicial

1. **Instalar dependencias:**
   ```bash
   pnpm install
   # o con npm:
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   Asegura las credenciales de `DATABASE_URL`, `JWT_SECRET` y almacenamiento según tu entorno.

3. **Levantar PostgreSQL con Docker:**
   ```bash
   docker compose up -d
   ```

4. **Generar cliente Prisma y ejecutar migraciones:**
   ```bash
   npm run prisma:generate
   npm run prisma:migrate
   npm run prisma:seed
   ```

---

## Comandos de Desarrollo y Pruebas

| Comando | Descripción |
|:---|:---|
| `npm run start:dev` | Inicia el servidor NestJS en modo desarrollo con recarga automática. |
| `npm run build` | Genera el cliente Prisma y compila el proyecto en `dist/`. |
| `npm run start:prod` | Ejecuta la compilación de producción (`node dist/main`). |
| `npm run test` | Ejecuta la suite de pruebas unitarias con Jest. |
| `npm run test:cov` | Ejecuta las pruebas unitarias con reporte de cobertura. |
| `npm run test:e2e` | Ejecuta las pruebas end-to-end. |
| `npm run prisma:studio` | Abre Prisma Studio para inspeccionar tablas y registros. |
| `npm run lint` | Ejecuta ESLint con corrección automática. |

---

## Documentación de la API (Swagger)

Con el servidor activo, la documentación interactiva OpenAPI / Swagger está disponible en:

* **Local:** `http://localhost:3000/api/docs`

### Principales Endpoints

| Módulo | Endpoints Destacados |
|:---|:---|
| **Health** | `GET /health` — Verificación de estado del servidor y base de datos. |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`. |
| **Clients & Products** | CRUD completo de alumnos/clientes y programas académicos. |
| **Debts** | Gestión de adquisiciones, precios acordados, cuotas diferidas y días de corte. |
| **Payments & Excel** | Registro de pagos, anulaciones y exportación corporativa `GET /api/v1/payments/export/historial-cobros`. |
| **Documents (OCR)** | `POST /documents/analyze` — Integración empresarial con Amazon Textract (con credenciales corporativas). |
| **Reconciliation** | Importación de estados de cuenta bancarios y conciliación automática/manual. |
| **CashFlow** | Reporte de flujo de efectivo semanal proyectado vs. recaudado. |

---

## Arquitectura del Proyecto

Cada módulo de negocio sigue **Clean Architecture** organizada por capas (`api`, `application`, `domain`, `infrastructure`):

```text
src/
├── main.ts                          # Bootstrap, Swagger, CORS y ValidationPipe global
├── app.module.ts                    # Módulo raíz, guards JWT/Roles y filtros HTTP
├── common/                          # Decoradores (@Public, @CurrentUser, @Roles), guards y utilidades
├── context/
│   ├── config/                      # Validación de variables de entorno
│   └── database/                    # PrismaService y PrismaModule (pg adapter)
└── modules/
    ├── auth/                        # Autenticación JWT, cookies httpOnly y bcrypt
    ├── cashflow/                    # Proyecciones y reportes de flujo de caja
    ├── clients/                     # Gestión de clientes y validación de cédulas/RUC
    ├── debts/                       # Cartera, planes en cuotas y cálculo de mora
    ├── documents/                   # Normalización y análisis OCR de comprobantes
    ├── health/                      # Health check
    ├── invoices/                    # Control de facturación
    ├── payments/                    # Pagos, almacenamiento R2 y servicio ExcelJS multi-pestaña
    ├── products/                    # Catálogo de programas educativos
    ├── reconciliation/              # Conciliación bancaria automatizada
    └── users/                       # Administración de usuarios y permisos
```

---

## Flujo de Ramas (GitFlow)

| Rama | Propósito |
|:---|:---|
| `main` | Producción / Despliegue. Reservada para compilación Docker y publicación en servidor. |
| `develop` | Desarrollo Principal. Rama activa de trabajo diario e integración continua. |
| `feature/*` | Ramas específicas por historia de usuario antes de integrarse. |

---

<div align="center">
Desarrollado para <strong>Clear Minds Consultores</strong> · Proyecto <strong>CMC Cobranzas</strong>
</div>
