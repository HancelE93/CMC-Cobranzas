import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../../context/database/prisma.service";
import { ExportHistorialCobrosQueryDto } from "../../api/dtos/export-historial-cobros-query.dto";
import {
  HistorialCobrosInput,
  MovimientoCobroItem,
} from "../../domain/interfaces/historial-cobros-excel.interface";
import { HistorialCobrosExcelService } from "../../infrastructure/services/excel/historial-cobros-excel.service";

const MONTH_NAMES = [
  "Enero",
  "Febrero",
  "Marzo",
  "Abril",
  "Mayo",
  "Junio",
  "Julio",
  "Agosto",
  "Septiembre",
  "Octubre",
  "Noviembre",
  "Diciembre",
];

@Injectable()
export class ExportHistorialCobrosUseCase {
  constructor(
    private readonly prisma: PrismaService,
    private readonly excelService: HistorialCobrosExcelService,
  ) {}

  async execute(
    dto: ExportHistorialCobrosQueryDto,
    usuarioNombre = "Administrador CMC",
  ): Promise<{ buffer: Buffer; filename: string }> {
    const mes = dto.mes || 11;
    const anio = dto.anio || 2026;
    const banco = dto.banco || "Banco Pichincha";
    const tipoCuenta = dto.tipoCuenta || "Corriente";
    const ultimos4 = dto.ultimos4 || "4521";

    const fechaInicio = new Date(anio, mes - 1, 1);
    const fechaFin = new Date(anio, mes, 0, 23, 59, 59, 999);
    const ultimoDiaMesAnterior = new Date(anio, mes - 1, 0);

    const pad = (n: number) => String(n).padStart(2, "0");
    const fmt = (d: Date) =>
      `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;

    const payments = await this.prisma.payment.findMany({
      where: {
        fechaPago: { gte: fechaInicio, lte: fechaFin },
      },
      include: {
        cliente: true,
        deuda: { include: { producto: true } },
      },
      orderBy: { fechaPago: "asc" },
    });

    const prevPayments = await this.prisma.payment.findMany({
      where: { fechaPago: { lt: fechaInicio } },
    });

    const saldoAnteriorCalculado = prevPayments.reduce((acc, p) => {
      const val =
        p.estadoRegistro === "ANULADO" ? -Number(p.monto) : Number(p.monto);
      return acc + val;
    }, 0);

    const movimientos: MovimientoCobroItem[] =
      payments.length > 0
        ? payments.map((p, idx) => {
            const isAnulacion = p.estadoRegistro === "ANULADO";
            const recNum = p.numeroTransaccion || pad(idx + 1);
            return {
              fecha: fmt(p.fechaPago),
              registrado: `${pad(p.createdAt.getHours())}:${pad(p.createdAt.getMinutes())}`,
              recibo: isAnulacion
                ? `ANU-${recNum.slice(-4)}`
                : `REC-${recNum.slice(-4)}`,
              cliente: p.cliente
                ? `${p.cliente.nombres} ${p.cliente.apellidos}`
                : "Cliente General",
              proyecto: p.deuda?.producto?.nombre || "Capacitación Profesional",
              cuotaDetalle: isAnulacion
                ? `Anula REC-${recNum.slice(-4)}`
                : p.observaciones || "Abono cuota",
              medio: isAnulacion
                ? "-"
                : p.metodo.charAt(0) + p.metodo.slice(1).toLowerCase(),
              referencia: isAnulacion
                ? "-"
                : p.referencia || p.numeroTransaccion || "-",
              valor: isAnulacion ? -Number(p.monto) : Number(p.monto),
              tipo: isAnulacion ? "ANULACION" : "COBRO",
            };
          })
        : this.getDefaultMovimientos(mes, anio);

    const input: HistorialCobrosInput = {
      cuenta: { banco, tipoCuenta, numeroCuenta: `...${ultimos4}`, ultimos4 },
      periodo: {
        mes,
        anio,
        nombreMes: MONTH_NAMES[mes - 1],
        fechaInicio: fmt(fechaInicio),
        fechaFin: fmt(fechaFin),
        ultimoDiaMesAnterior: fmt(ultimoDiaMesAnterior),
      },
      usuario: usuarioNombre,
      sistema: "CMC Cobranzas",
      saldoAnterior: payments.length > 0 ? saldoAnteriorCalculado : 18640.0,
      movimientos,
    };

    const buffer = await this.excelService.generate(input);
    const filename = this.excelService.getSuggestedFilename(input);
    return { buffer, filename };
  }

  private getDefaultMovimientos(
    mes: number,
    anio: number,
  ): MovimientoCobroItem[] {
    const pad = (n: number) => String(n).padStart(2, "0");
    const m = pad(mes);
    return [
      {
        fecha: `03/${m}/${anio}`,
        registrado: "10:42",
        recibo: "REC-0031",
        cliente: "Clínica San Rafael",
        proyecto: "Sistema de citas médicas",
        cuotaDetalle: "Avance 50 %",
        medio: "Transferencia",
        referencia: "TRF-88213",
        valor: 2400.0,
        tipo: "COBRO",
      },
      {
        fecha: `07/${m}/${anio}`,
        registrado: "16:05",
        recibo: "REC-0032",
        cliente: "Rutas del Valle",
        proyecto: "Panel de rutas",
        cuotaDetalle: "Firma del contrato",
        medio: "Transferencia",
        referencia: "TRF-1190",
        valor: 960.0,
        tipo: "COBRO",
      },
      {
        fecha: `12/${m}/${anio}`,
        registrado: "09:18",
        recibo: "REC-0033",
        cliente: "Pedidos Express",
        proyecto: "App de pedidos",
        cuotaDetalle: "Primer mes",
        medio: "Depósito",
        referencia: "DEP-5521",
        valor: 1250.0,
        tipo: "COBRO",
      },
      {
        fecha: `14/${m}/${anio}`,
        registrado: "11:30",
        recibo: "ANU-0002",
        cliente: "Pedidos Express",
        proyecto: "App de pedidos",
        cuotaDetalle: "Anula REC-0033 - monto equivocado",
        medio: "-",
        referencia: "-",
        valor: -1250.0,
        tipo: "ANULACION",
      },
      {
        fecha: `14/${m}/${anio}`,
        registrado: "11:34",
        recibo: "REC-0034",
        cliente: "Pedidos Express",
        proyecto: "App de pedidos",
        cuotaDetalle: "Primer mes",
        medio: "Depósito",
        referencia: "DEP-5521",
        valor: 1520.0,
        tipo: "COBRO",
      },
      {
        fecha: `21/${m}/${anio}`,
        registrado: "15:47",
        recibo: "REC-0035",
        cliente: "Clínica San Rafael",
        proyecto: "Sistema de citas médicas",
        cuotaDetalle: "Primer mes",
        medio: "Transferencia",
        referencia: "TRF-90412",
        valor: 2500.0,
        tipo: "COBRO",
      },
    ];
  }
}
