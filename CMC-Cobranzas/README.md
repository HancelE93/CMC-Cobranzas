<div align="center">

# CMC Cobranzas — Frontend Web

### Plataforma Ejecutiva de Gestión de Cartera, Cobranzas, Conciliación Bancaria y Reportes Financieros

<a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black" alt="React" /></a>
<a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" /></a>
<a href="https://vite.dev/"><img src="https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white" alt="Vite" /></a>
<a href="https://tailwindcss.com/"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white" alt="TailwindCSS" /></a>
<a href="https://github.com/exceljs/exceljs"><img src="https://img.shields.io/badge/ExcelJS-4.4-217346?style=for-the-badge&logo=microsoftexcel&logoColor=white" alt="ExcelJS" /></a>

</div>

---

## Descripción General

**CMC Cobranzas** es la aplicación web oficial de **Clear Minds Consultores** para la administración integral del ciclo de cobranza académica y empresarial. Centraliza el control de clientes, programas educativos, deudas diferidas en cuotas, validación de comprobantes bancarios mediante OCR en cliente (`Tesseract.js`), conciliación bancaria y generación de reportes ejecutivos auditados en **Excel (`.xlsx`)** y **PDF**.

> [!NOTE]
> **Modo Demo en Vercel:** Si la API backend no está conectada en el entorno de demostración, la aplicación conmuta automáticamente a modo *Standalone* local con datos semilla y usuarios demo en 1 clic (`admin` / `Admin123*`).

---

## Funcionalidades Principales

| Módulo | Capacidades Clave |
|:---|:---|
| **Gestión de Cartera y Cuotas** | Registro de ventas al contado o diferidas (`1, 2, 3, 6, 9, 12 meses`) con día de corte configurable, cálculo exacto sobre Precio Acordado, proyección de vencimientos y detección automática de mora por cuota. |
| **Cobranzas y Comprobantes OCR** | Registro de abonos y cuotas con carga de comprobantes bancarios, lectura inteligente asistida por OCR (`Tesseract.js` + parseador multi-banco), validación contra saldo pendiente, recordatorios por WhatsApp y emisión de recibos oficiales. |
| **Exportación Ejecutiva (Excel & PDF)** | Libros nativos `.xlsx` multi-pestaña (Detalle + Resumen Ejecutivo) con fórmulas vivas (`=SUM`), formato contable `@` para cédulas, carga diferida (*lazy loading*) de `exceljs`, cronograma detallado en columna `Fechas de Cuotas`, progreso de cuotas pagadas y PDF corporativo. |
| **Conciliación Bancaria y Flujo** | Cruce automático y manual de movimientos bancarios, badges visuales por entidad, semáforo de estados (`en_comprobacion`, `parcial`, `pagada`, `anulada`) y proyección semanal de flujo de efectivo. |
| **Facturación y Auditoría** | Trazabilidad completa de acciones de usuarios, roles y permisos granulares, validación oficial Módulo 10 de cédulas ecuatorianas y emisión de documentos tributarios. |

---

## Stack Tecnológico

* **Core:** React 19, TypeScript 5.9, Vite 8
* **Estilos e Interfaz:** Tailwind CSS v4, Lucide Icons, Motion
* **Reportes:** ExcelJS 4.4 (carga dinámica bajo demanda) e impresión PDF corporativa
* **OCR Cliente:** Tesseract.js + parseador multi-entidad (`receiptParser.ts`)
* **Calidad de Código:** ESLint 9, Prettier, TypeScript strict check

---

## Requisitos Previos

* **Node.js:** v22 LTS o superior
* **Gestor de paquetes:** `pnpm` (recomendado) o `npm`
* **Backend activo (opcional en modo demo):** `CMC-Cobranzas-Backend` ejecutándose localmente (`http://localhost:3000`) o en el entorno configurado

---

## Instalación y Uso Local

1. **Instalar dependencias:**
   ```bash
   pnpm install
   # o con npm:
   npm install
   ```

2. **Configurar variables de entorno:**
   Crea o ajusta tu archivo `.env` local apuntando a la API de desarrollo:
   ```env
   VITE_API_URL=http://localhost:3000/api/v1
   ```

3. **Iniciar el servidor de desarrollo:**
   ```bash
   npm run dev
   ```
   La aplicación quedará disponible en **`http://localhost:5173`**.

---

## Scripts Disponibles

| Comando | Descripción |
|:---|:---|
| `npm run dev` | Inicia el servidor de desarrollo Vite en el puerto `5173`. |
| `npm run build` | Genera el paquete optimizado de producción en `dist/`. |
| `npm run preview` | Previsualiza localmente la compilación de producción. |
| `npm run lint` | Ejecuta ESLint con corrección automática sobre `src/`. |
| `npm run format` | Formatea el código fuente con Prettier. |
| `npx tsc --noEmit` | Verifica el tipado estricto de TypeScript sin emitir archivos. |

---

## Estructura del Proyecto

```text
CMC-Cobranzas/
├── public/
│   └── assets/                        # Logotipos corporativos oficiales (Clear Minds)
├── src/
│   ├── components/                    # Componentes reutilizables, modales y layout
│   ├── context/                       # Estado global financiero (AppContext)
│   ├── data/                          # Datos semilla y catálogos iniciales
│   ├── services/                      # Cliente HTTP y comunicación con el Backend API
│   ├── types/                         # Definiciones TypeScript de dominio
│   ├── utils/
│   │   ├── executive-exporter.ts      # Generador corporativo ExcelJS (.xlsx) y PDF
│   │   ├── ecuadorian-id.validator.ts # Validador oficial de cédulas Módulo 10
│   │   ├── bank-badge.tsx             # Badges visuales de bancos ecuatorianos
│   │   ├── ocrService.ts              # Motor OCR cliente con Tesseract.js
│   │   └── receiptParser.ts           # Parseador multi-banco de comprobantes
│   └── views/                         # Vistas de negocio (Deudas, Clientes, Cobros, Conciliación, Reportes)
├── deploy/                            # Configuración Nginx y scripts de despliegue VPS
├── Dockerfile
└── package.json
```

---

## Flujo de Ramas (GitFlow)

| Rama | Propósito |
|:---|:---|
| `main` | Producción / Despliegue continuo en Vercel. Reservada para versiones estables aprobadas. |
| `develop` | Desarrollo Principal. Rama activa de integración y pruebas funcionales. |
| `feature/*` / `refactor/*` | Ramas puntuales por historia de usuario antes de integrarse. |

---

<div align="center">
Desarrollado para <strong>Clear Minds Consultores</strong> · Proyecto <strong>CMC Cobranzas</strong>
</div>
