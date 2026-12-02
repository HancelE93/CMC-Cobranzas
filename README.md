<div align="center">

# CMC Cobranzas — Plataforma Ejecutiva de Gestión Financiera

### Gestión de Cartera, Cuotas Diferidas, Conciliación Bancaria, OCR Inteligente y Reportes Auditados

Desarrollado para **Clear Minds Consultores**

<br/>

<a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React 19" /></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9_Strict-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite 8" /></a>
<a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="Tailwind CSS v4" /></a>
<a href="https://nestjs.com/"><img src="https://img.shields.io/badge/NestJS-11-E0234E?style=for-the-badge&logo=nestjs&logoColor=white" alt="NestJS 11" /></a>
<a href="https://www.prisma.io/"><img src="https://img.shields.io/badge/Prisma-7-2D3748?style=for-the-badge&logo=prisma&logoColor=white" alt="Prisma 7" /></a>
<a href="https://www.postgresql.org/"><img src="https://img.shields.io/badge/PostgreSQL-16-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL 16" /></a>
<a href="https://github.com/exceljs/exceljs"><img src="https://img.shields.io/badge/ExcelJS-4.4-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white" alt="ExcelJS" /></a>
<a href="https://jestjs.io/"><img src="https://img.shields.io/badge/Jest-Testing-C21325?style=for-the-badge&logo=jest&logoColor=white" alt="Jest" /></a>
<a href="https://vercel.com/"><img src="https://img.shields.io/badge/Deploy-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white" alt="Vercel" /></a>

<br/><br/>

**Cartera Diferida · Lectura OCR Multi-Banco · Conciliación Bancaria · Exportación Excel/PDF · Trazabilidad RBAC**

</div>

---

## Resumen Ejecutivo para Evaluadores y Reclutadores

**CMC Cobranzas** es una solución Full-Stack empresarial diseñada para administrar el ciclo completo de cobranzas académicas y empresariales en **Clear Minds Consultores**. Centraliza el control de clientes (con validación oficial Módulo 10 del Registro Civil del Ecuador), programas educativos, deudas al contado o diferidas en cuotas, validación de comprobantes bancarios mediante OCR, conciliación bancaria automatizada y generación de reportes contables auditados en **Excel (`.xlsx`)** y **PDF**.

> [!TIP]
> **Modo Demo Interactivo en Vercel (Sin Configuración Previa):**
> El frontend cuenta con un modo de contingencia *Standalone*. Si la API de NestJS no está activa en el entorno de demostración, la aplicación conmuta automáticamente a almacenamiento local sin errores de red, permitiendo probar todos los flujos (ventas, cuotas, OCR de comprobantes, conciliación, exportación `.xlsx`/PDF y auditoría) en **1 clic**.

### Credenciales de Acceso Rápido (Demo)

| Perfil | Usuario | Contraseña | Alcance y Permisos |
|:---|:---|:---|:---|
| **Administrador General** | `admin` | `Admin123*` | Control total del sistema, auditoría, usuarios, RBAC y finanzas. |
| **Operador de Cobranzas** | `espin` | `Admin123*` | Cartera, registro de pagos, OCR, conciliación bancaria y facturación. |
| **Líder de Cartera** | `chris` | `Admin123*` | Seguimiento de cobranzas, compromisos de pago y aprobaciones. |
| **Contabilidad y Facturas** | `contabilidad01` | `Admin123*` | Control documental de facturas SRI y conciliación bancaria. |

---

## Arquitectura OCR: AWS Textract (Entorno Empresa) vs. Motor Local (Portafolio)

> [!IMPORTANT]
> **Nota Técnica sobre AWS Textract y Credenciales Corporativas:**
> En el entorno productivo de la empresa se utilizó **Amazon Web Services (AWS Textract)** mediante el endpoint `POST /documents/analyze` del backend para la extracción documental en la nube. Debido a que dicha integración operaba con **credenciales IAM privadas y políticas de seguridad exclusivas de la empresa**, **no se implementó ni expuso AWS Textract en este repositorio público/portafolio**.
>
> **Solución de Ingeniería Aplicada:** Para mantener la funcionalidad 100% operativa y evaluable por cualquier reclutador sin requerir llaves cloud, se implementó un **motor OCR inteligente en el navegador (`Tesseract.js`)** combinado con un **parseador heurístico multi-etapa en TypeScript (`receiptParser.ts`)**. Esto garantiza procesamiento local sin costos operativos, privacidad total de datos bancarios y detección automática multi-entidad.

### Capacidades del Motor OCR Integrado

1. **Detección Multi-Entidad Bancaria (Ecosistema Ecuatoriano):** Identifica automáticamente *Banco Pichincha, Produbanco, Banco del Pacífico, Banco Guayaquil, Banco Bolivariano, Banco Internacional, BGR, Banco Solidario, Cooperativas (JEP, CPN, Alianza del Valle, 29 de Octubre), Deuna, PayPhone, PayPal* y comprobantes/facturas del SRI.
2. **Prioridad Emisor vs. Destino:** Penaliza menciones de cuenta beneficiaria (`"Para:"`, `"Banco destino:"`) en transferencias interbancarias para extraer con exactitud el banco emisor de la cabecera.
3. **Extracción Resiliente de Montos, Fechas y Referencias:** Soporta formatos con o sin símbolo `$`, separadores mixtos (`,` / `.`), errores tipográficos de lectura (`.OO` → `.00`) y permite editar libremente cualquier campo autocompletado en **Registrar Pago**, **Nueva Compra** y **Facturación Documental**.

---

## Funcionalidades Principales

| Módulo | Capacidades Clave |
|:---|:---|
| **Gestión de Cartera y Cuotas** | Ventas al contado o diferidas (`1, 2, 3, 6, 9, 12 meses`) con día de corte configurable, cálculo sobre Precio Acordado, cronograma detallado (`Fechas de Cuotas`), progreso (`X de Y cuotas pagadas`) y cálculo automático de mora. |
| **Cobranzas, OCR y WhatsApp** | Registro de abonos con carga de comprobantes bancarios, lectura automática OCR, validación contra saldo pendiente, emisión/impresión de recibos oficiales foliados y envío directo de recordatorios de cobro por **WhatsApp**. |
| **Exportación Ejecutiva (Excel & PDF)** | Libros nativos `.xlsx` multi-pestaña (Detalle + Resumen Ejecutivo) con **ExcelJS 4.4**, fórmulas vivas (`=SUM`), formato contable `@` para cédulas, logotipo corporativo, auto-ajuste de columnas y reportes PDF con membrete oficial. |
| **Conciliación Bancaria y Flujo** | Importación de extractos bancarios, cruce automático (`Entidad + N° Transacción + Monto`) y manual, badges visuales por banco, semáforo de estados y proyección semanal de flujo de efectivo. |
| **Validación Ecuatoriana y Facturación** | Algoritmo oficial **Módulo 10 del Registro Civil** para validación de cédulas y provincias (`ecuadorian-id.validator.ts`), además de archivo documental de facturas SRI. |
| **Seguridad RBAC y Auditoría** | Autenticación JWT con cookies `httpOnly` y `bcrypt`, matriz granular de permisos por módulo/acción (`Ver`, `Crear`, `Modificar`, `Eliminar`, `Aprobar`, `Exportar`) y bitácora inmutable de trazabilidad. |

---

## Stack Tecnológico

<table>
<tr>
<td width="50%" valign="top">

### Frontend Web (`CMC-Cobranzas`)
* **Core:** React 19, TypeScript 5.9 (strict), Vite 8
* **Estilos e UI:** Tailwind CSS v4, Lucide Icons, Motion
* **Reportes:** ExcelJS 4.4 (carga dinámica) + PDF corporativo
* **OCR Cliente:** Tesseract.js + Parseador Heurístico TS
* **Calidad:** ESLint 9, Prettier, TypeScript `tsc --noEmit`

</td>
<td width="50%" valign="top">

### Backend API (`CMC-Cobranzas-Backend`)
* **Core:** NestJS 11, TypeScript, Clean / Hexagonal Architecture
* **Base de Datos:** PostgreSQL 16 + Prisma ORM 7 (`pg` adapter)
* **Seguridad:** JWT, Cookies `httpOnly`, `bcrypt`, RBAC Guards
* **Documentos & Excel:** ExcelJS (multi-pestaña), Cloudflare R2, *AWS Textract (en entorno empresarial)*
* **Testing & Docs:** Jest (pruebas unitarias y e2e), Swagger / OpenAPI

</td>
</tr>
</table>

---

## Arquitectura del Repositorio

```text
CMC-Cobranzas/
├── CMC-Cobranzas/                      # Frontend Web SPA (React 19 + Vite 8 + Tailwind v4)
│   ├── public/assets/                  # Logotipos corporativos oficiales (Clear Minds)
│   ├── src/
│   │   ├── components/                 # Componentes reutilizables, modales y layout
│   │   ├── context/                    # Estado global financiero y exportaciones (AppContext)
│   │   ├── data/                       # Datos semilla y catálogos iniciales para modo demo
│   │   ├── services/                   # Cliente HTTP y comunicación con la API REST
│   │   ├── types/                      # Definiciones TypeScript de dominio
│   │   ├── utils/
│   │   │   ├── executive-exporter.ts   # Generador corporativo ExcelJS (.xlsx) y PDF
│   │   │   ├── ecuadorian-id.validator.ts # Validador oficial Módulo 10 (Registro Civil)
│   │   │   ├── bank-badge.tsx          # Badges visuales de entidades bancarias
│   │   │   ├── ocrService.ts           # Motor OCR cliente con Tesseract.js
│   │   │   └── receiptParser.ts        # Parseador multi-banco de comprobantes y facturas
│   │   └── views/                      # Vistas (Dashboard, Deudas, Clientes, Conciliación, Reportes)
│   ├── deploy/                         # Configuración Nginx y scripts de despliegue VPS
│   ├── Dockerfile
│   └── package.json
│
├── CMC-Cobranzas-Backend/              # Backend API REST (NestJS 11 + Prisma 7 + PostgreSQL 16)
│   ├── prisma/                         # Esquema relacional, migraciones y seed
│   ├── src/
│   │   ├── main.ts                     # Bootstrap, Swagger (/api/docs), CORS y ValidationPipe
│   │   ├── app.module.ts               # Módulo raíz, guards JWT/Roles y filtros HTTP
│   │   ├── common/                     # Decoradores (@Public, @CurrentUser, @Roles), guards
│   │   ├── context/                    # Validación de entorno y PrismaService (pg adapter)
│   │   └── modules/                    # Módulos Clean Architecture (api / application / domain / infra)
│   │       ├── auth/                   # Autenticación JWT, cookies httpOnly y bcrypt
│   │       ├── cashflow/               # Proyecciones y reportes de flujo de caja
│   │       ├── clients/                # Gestión de clientes y validación de cédulas/RUC
│   │       ├── debts/                  # Cartera, planes en cuotas y cálculo de mora
│   │       ├── documents/              # Normalización y análisis documental
│   │       ├── health/                 # Health check del servidor y BD
│   │       ├── invoices/               # Control de facturación documental
│   │       ├── payments/               # Pagos, almacenamiento R2 y servicio ExcelJS multi-pestaña
│   │       ├── products/               # Catálogo de programas educativos
│   │       ├── reconciliation/         # Conciliación bancaria automatizada
│   │       └── users/                  # Administración de usuarios y permisos RBAC
│   ├── docker-compose.yml              # Contenedor PostgreSQL 16
│   └── package.json
│
└── README.md
```

---

## Instalación y Uso Local

### Requisitos Previos

* **Node.js:** v22 LTS o superior
* **Gestor de paquetes:** `pnpm` (recomendado) o `npm`
* **Docker & Docker Compose:** para levantar PostgreSQL 16 en entorno local

### 1. Clonar el Repositorio

```bash
git clone https://github.com/HancelE93/CMC-Cobranzas.git
cd CMC-Cobranzas
```

### 2. Levantar el Backend (`CMC-Cobranzas-Backend`)

```bash
cd CMC-Cobranzas-Backend
npm install
cp .env.example .env
docker compose up -d
npm run prisma:generate
npm run prisma:migrate
npm run prisma:seed
npm run start:dev
```

| Servicio Backend | URL Local |
|:---|:---|
| **API REST** | `http://localhost:3000/api/v1` |
| **Documentación Swagger** | `http://localhost:3000/api/docs` |
| **Health Check** | `http://localhost:3000/health` |

### 3. Levantar el Frontend (`CMC-Cobranzas`)

En otra terminal desde la raíz:

```bash
cd CMC-Cobranzas
npm install
npm run dev
```

* Configura `.env` si deseas apuntar a un backend distinto: `VITE_API_URL=http://localhost:3000/api/v1`
* Aplicación disponible en: **`http://localhost:5173`**

---

## Scripts y Endpoints Principales

<details>
<summary><strong>Ver comandos disponibles del Frontend y Backend</strong></summary>

### Frontend (`CMC-Cobranzas`)

| Comando | Descripción |
|:---|:---|
| `npm run dev` | Inicia el servidor de desarrollo Vite en el puerto `5173`. |
| `npm run build` | Genera el paquete optimizado de producción en `dist/`. |
| `npm run preview` | Previsualiza localmente la compilación de producción. |
| `npm run lint` | Ejecuta ESLint con corrección automática sobre `src/`. |
| `npm run format` | Formatea el código fuente con Prettier. |
| `npx tsc --noEmit` | Verifica el tipado estricto de TypeScript sin emitir archivos. |

### Backend (`CMC-Cobranzas-Backend`)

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

</details>

<details>
<summary><strong>Ver principales Endpoints de la API REST (NestJS + Swagger)</strong></summary>

| Módulo | Endpoints Destacados |
|:---|:---|
| **Health** | `GET /health` — Verificación de estado del servidor y base de datos. |
| **Auth** | `POST /auth/register`, `POST /auth/login`, `POST /auth/refresh`, `POST /auth/logout`, `GET /auth/me`. |
| **Clients & Products** | CRUD completo de alumnos/clientes y programas académicos. |
| **Debts** | Gestión de adquisiciones, precios acordados, cuotas diferidas y días de corte. |
| **Payments & Excel** | Registro de pagos, anulaciones y exportación corporativa `GET /api/v1/payments/export/historial-cobros`. |
| **Documents (OCR)** | `POST /documents/analyze` — Integración con Amazon Textract en entorno empresarial (sustituida por OCR cliente en demo). |
| **Reconciliation** | Importación de estados de cuenta bancarios y conciliación automática/manual. |
| **CashFlow** | Reporte de flujo de efectivo semanal proyectado vs. recaudado. |

</details>

---

## Flujo de Trabajo, Estándares e Identidad Visual

### Flujo de Ramas (GitFlow)

| Rama | Propósito |
|:---|:---|
| `main` | Producción / Despliegue continuo en Vercel y Docker. |
| `develop` | Integración principal de funcionalidades y pruebas. |
| `feature/*` | Ramas puntuales por historia de usuario o mejora. |

### Estándares de Código

* **Clean Architecture & Clean Code:** Separación estricta de capas (`api`, `application`, `domain`, `infrastructure`), funciones pequeñas, tipado estricto y cero duplicación lógica.
* **Conventional Commits:** `<type>(<scope>): <short description>` (ej. `feat(export): integrate executive reporting, installment schedule and bank badges`).

| Color Institucional | Hexadecimal | Uso |
|:---|:---|:---|
| **Azul Institucional** | `#2C3E50` | Encabezados ejecutivos, tablas contables y navegación |
| **Azul Principal** | `#00A3E0` | Acciones primarias, badges activos e indicadores |
| **Azul Oscuro** | `#1A252F` | Fondos de contraste y reportes corporativos |

---

<div align="center">

### CMC COBRANZAS

**FINANCIAL MANAGEMENT · BANK RECONCILIATION · INTELLIGENT OCR · AUDITABILITY**

Desarrollado para **Clear Minds Consultores**

<sub>React 19 · TypeScript · NestJS 11 · Prisma 7 · PostgreSQL 16 · ExcelJS · Tesseract.js</sub>

</div>
