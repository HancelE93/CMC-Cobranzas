import { CellValue, Worksheet } from "exceljs";
import {
  HistorialCobrosInput,
  MovimientoCobroItem,
} from "../../../domain/interfaces/historial-cobros-excel.interface";

const NAVY = "FF1E1B4B";
const TITLE_DARK = "FF0F172A";
const SUBTITLE_GRAY = "FF475569";
const META_GRAY = "FF64748B";
const SOFT_BLUE = "FFEEF2FF";
const CANCEL_BG = "FFFEF2F2";
const CANCEL_TXT = "FFDC2626";
const ZEBRA_BG = "FFF8FAFC";
const BORDER_COLOR = "FFE2E8F0";
const NUM_FMT = '#,##0.00;-#,##0.00;"-"';

export class HistorialCobrosMonthlySheetBuilder {
  static build(ws: Worksheet, input: HistorialCobrosInput): void {
    ws.columns = [
      { key: "fecha", width: 14 },
      { key: "reg", width: 14 },
      { key: "recibo", width: 15 },
      { key: "cli", width: 26 },
      { key: "proy", width: 24 },
      { key: "cuota", width: 28 },
      { key: "medio", width: 16 },
      { key: "ref", width: 16 },
      { key: "val", width: 16 },
      { key: "acum", width: 16 },
    ];
    ws.views = [{ state: "frozen", ySplit: 6 }];
    this.buildHeader(ws, input);
    this.buildTableHeader(ws);
    this.buildInitialBalance(ws, input);
    const lastRow = this.buildDataRows(ws, input);
    this.buildTotalsRow(ws, input, lastRow);
  }

  private static buildHeader(ws: Worksheet, input: HistorialCobrosInput): void {
    const { cuenta, periodo, usuario, sistema } = input;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const gen = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;

    ws.getCell("D1").value =
      `Historial de cobros · ${cuenta.banco} · ${cuenta.tipoCuenta} ···${cuenta.ultimos4}`;
    ws.getCell("D1").font = {
      name: "Segoe UI",
      size: 14,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    ws.getCell("D2").value =
      `Periodo: ${periodo.nombreMes.toLowerCase()} ${periodo.anio} · Saldo según cobros registrados (no es el saldo bancario)`;
    ws.getCell("D2").font = {
      name: "Segoe UI",
      size: 10,
      color: { argb: SUBTITLE_GRAY },
    };
    ws.getCell("D3").value =
      `Generado el ${gen} por ${usuario} · ${sistema || "CMC Cobranzas"}`;
    ws.getCell("D3").font = {
      name: "Segoe UI",
      size: 9,
      color: { argb: META_GRAY },
    };

    ws.getRow(1).height = 26;
    ws.getRow(2).height = 20;
    ws.getRow(3).height = 18;
    ws.getRow(4).height = 10;
    for (let r = 1; r <= 4; r++) {
      for (let c = 1; c <= 10; c++) {
        ws.getCell(r, c).fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: "FFFFFFFF" },
        };
        ws.getCell(r, c).border = {};
      }
    }
  }

  private static buildTableHeader(ws: Worksheet): void {
    const headers = [
      "Fecha",
      "Registrado",
      "Recibo",
      "Cliente",
      "Proyecto",
      "Cuota / detalle",
      "Medio",
      "Referencia",
      "Valor",
      "Acumulado",
    ];
    const r5 = ws.getRow(5);
    r5.height = 24;
    headers.forEach((h, idx) => {
      const c = r5.getCell(idx + 1);
      c.value = h;
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: NAVY } };
      c.font = {
        name: "Segoe UI",
        size: 10,
        bold: true,
        color: { argb: "FFFFFFFF" },
      };
      c.alignment = {
        vertical: "middle",
        horizontal: idx >= 8 ? "right" : "left",
      };
    });
    ws.autoFilter = "A5:J5";
  }

  private static buildInitialBalance(
    ws: Worksheet,
    input: HistorialCobrosInput,
  ): void {
    const r6 = ws.getRow(6);
    r6.height = 22;
    ws.mergeCells("A6:I6");
    const lbl = ws.getCell("A6");
    lbl.value = `Acumulado al ${input.periodo.ultimoDiaMesAnterior}`;
    lbl.font = {
      name: "Segoe UI",
      size: 9.5,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    lbl.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: SOFT_BLUE },
    };
    lbl.alignment = { vertical: "middle", horizontal: "left" };

    for (let c = 2; c <= 10; c++)
      r6.getCell(c).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: SOFT_BLUE },
      };
    const val = ws.getCell("J6");
    val.value = input.saldoAnterior;
    val.numFmt = NUM_FMT;
    val.font = {
      name: "Segoe UI",
      size: 9.5,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    val.alignment = { vertical: "middle", horizontal: "right" };
  }

  private static buildDataRows(
    ws: Worksheet,
    input: HistorialCobrosInput,
  ): number {
    let rowIdx = 7;
    input.movimientos.forEach((m: MovimientoCobroItem, i: number) => {
      const r = ws.getRow(rowIdx);
      r.height = 20;
      const isAnulacion = m.tipo === "ANULACION" || m.valor < 0;
      const bg = isAnulacion ? CANCEL_BG : i % 2 === 1 ? ZEBRA_BG : "FFFFFFFF";
      const txtColor = isAnulacion ? CANCEL_TXT : TITLE_DARK;

      const vals = [
        m.fecha,
        m.registrado,
        m.recibo,
        m.cliente,
        m.proyecto,
        m.cuotaDetalle,
        isAnulacion ? "-" : m.medio,
        isAnulacion ? "-" : m.referencia,
        m.valor,
        { formula: `=J${rowIdx - 1}+I${rowIdx}` },
      ];

      vals.forEach((val, cIdx) => {
        const cell = r.getCell(cIdx + 1);
        cell.value = val as CellValue;
        cell.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: bg },
        };
        cell.font = {
          name: "Segoe UI",
          size: 9.5,
          bold: isAnulacion,
          color: { argb: txtColor },
        };
        cell.alignment = {
          vertical: "middle",
          horizontal: cIdx >= 8 ? "right" : "left",
        };
        cell.border = {
          top: { style: "thin", color: { argb: BORDER_COLOR } },
          bottom: { style: "thin", color: { argb: BORDER_COLOR } },
        };
        if (cIdx >= 8) cell.numFmt = NUM_FMT;
      });
      rowIdx++;
    });
    return rowIdx - 1;
  }

  private static buildTotalsRow(
    ws: Worksheet,
    input: HistorialCobrosInput,
    lastDataRow: number,
  ): void {
    const totalRow = lastDataRow + 1;
    const r = ws.getRow(totalRow);
    r.height = 24;

    const cobros = input.movimientos.filter(
      (m: MovimientoCobroItem) => m.tipo !== "ANULACION" && m.valor >= 0,
    ).length;
    const anuls = input.movimientos.filter(
      (m: MovimientoCobroItem) => m.tipo === "ANULACION" || m.valor < 0,
    ).length;
    const anulsLabel = anuls === 1 ? "1 anulación" : `${anuls} anulaciones`;

    ws.mergeCells(`A${totalRow}:H${totalRow}`);
    const lbl = ws.getCell(`A${totalRow}`);
    lbl.value = `Total cobrado en el mes (${cobros} cobros, ${anulsLabel})`;
    lbl.font = {
      name: "Segoe UI",
      size: 10,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    lbl.alignment = { vertical: "middle", horizontal: "left" };

    for (let c = 1; c <= 10; c++) {
      r.getCell(c).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: SOFT_BLUE },
      };
      r.getCell(c).border = {
        top: { style: "medium", color: { argb: NAVY } },
        bottom: { style: "double", color: { argb: NAVY } },
      };
    }

    const valSum = ws.getCell(`I${totalRow}`);
    valSum.value =
      lastDataRow >= 7 ? { formula: `=SUM(I7:I${lastDataRow})` } : 0;
    valSum.numFmt = NUM_FMT;
    valSum.font = {
      name: "Segoe UI",
      size: 10,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    valSum.alignment = { vertical: "middle", horizontal: "right" };

    const totalAcum = ws.getCell(`J${totalRow}`);
    totalAcum.value =
      lastDataRow >= 7 ? { formula: `=J${lastDataRow}` } : { formula: "=J6" };
    totalAcum.numFmt = NUM_FMT;
    totalAcum.font = {
      name: "Segoe UI",
      size: 10,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    totalAcum.alignment = { vertical: "middle", horizontal: "right" };
  }
}
