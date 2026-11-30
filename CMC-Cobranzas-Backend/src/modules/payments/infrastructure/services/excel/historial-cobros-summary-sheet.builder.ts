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
const ZEBRA_BG = "FFF8FAFC";
const BORDER_COLOR = "FFE2E8F0";
const NUM_FMT = '#,##0.00;-#,##0.00;"-"';

export class HistorialCobrosSummarySheetBuilder {
  static build(
    ws: Worksheet,
    input: HistorialCobrosInput,
    mSheet: string,
    lastRow: number,
  ): void {
    ws.columns = [
      { key: "a", width: 4 },
      { key: "b", width: 34 },
      { key: "c", width: 18 },
      { key: "d", width: 22 },
      { key: "e", width: 6 },
    ];
    this.buildHeader(ws, input);
    let curRow = this.buildKpis(ws, mSheet, lastRow);
    curRow = this.buildMethods(ws, input, mSheet, lastRow, curRow + 2);
    this.buildClients(ws, input, mSheet, lastRow, curRow + 2);
  }

  private static buildHeader(ws: Worksheet, input: HistorialCobrosInput): void {
    const { cuenta, periodo, usuario, sistema } = input;
    const now = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    const gen = `${pad(now.getDate())}/${pad(now.getMonth() + 1)}/${now.getFullYear()} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
    ws.getCell("B1").value =
      `Resumen Ejecutivo · ${cuenta.banco} · ${cuenta.tipoCuenta} ···${cuenta.ultimos4}`;
    ws.getCell("B1").font = {
      name: "Segoe UI",
      size: 14,
      bold: true,
      color: { argb: TITLE_DARK },
    };
    ws.getCell("B2").value =
      `Periodo: ${periodo.nombreMes} ${periodo.anio} · Indicadores consolidados y desglose analítico`;
    ws.getCell("B2").font = {
      name: "Segoe UI",
      size: 10,
      color: { argb: SUBTITLE_GRAY },
    };
    ws.getCell("B3").value =
      `Generado el ${gen} por ${usuario} · ${sistema || "CMC Cobranzas"}`;
    ws.getCell("B3").font = {
      name: "Segoe UI",
      size: 9,
      color: { argb: META_GRAY },
    };
    ws.getRow(4).height = 10;
  }

  private static buildKpis(
    ws: Worksheet,
    mSheet: string,
    lRow: number,
  ): number {
    this.formatHeaderRow(ws, 5, [
      "Indicadores Clave del Período",
      "Monto / Valor",
    ]);
    const ref = `'${mSheet}'!I7:I${lRow}`;
    const items: Array<[string, CellValue, string]> = [
      [
        "Total Ingresos Brutos (Cobros)",
        { formula: `=SUMIF(${ref}, ">0")` },
        NUM_FMT,
      ],
      [
        "Total Anulaciones (Notas de Crédito)",
        { formula: `=SUMIF(${ref}, "<0")` },
        NUM_FMT,
      ],
      ["Flujo Neto del Mes", { formula: `=C6+C7` }, NUM_FMT],
      ["Saldo Acumulado Anterior", { formula: `='${mSheet}'!J6` }, NUM_FMT],
      [
        "Saldo Acumulado Final del Período",
        { formula: `='${mSheet}'!J${lRow + 1}` },
        NUM_FMT,
      ],
      [
        "Total de Operaciones Registradas",
        { formula: `=COUNTA('${mSheet}'!C7:C${lRow})` },
        "#,##0",
      ],
    ];
    items.forEach((item, i) => {
      const row = 6 + i;
      const cA = ws.getCell(`B${row}`);
      const cB = ws.getCell(`C${row}`);
      cA.value = item[0];
      cB.value = item[1];
      cB.numFmt = item[2];
      [cA, cB].forEach((c, idx) => {
        c.fill = {
          type: "pattern",
          pattern: "solid",
          fgColor: { argb: i % 2 === 1 ? ZEBRA_BG : "FFFFFFFF" },
        };
        c.font = {
          name: "Segoe UI",
          size: 9.5,
          bold: i === 2 || i === 4,
          color: { argb: TITLE_DARK },
        };
        c.alignment = {
          vertical: "middle",
          horizontal: idx === 0 ? "left" : "right",
        };
        c.border = {
          top: { style: "thin", color: { argb: BORDER_COLOR } },
          bottom: { style: "thin", color: { argb: BORDER_COLOR } },
        };
      });
    });
    return 6 + items.length - 1;
  }

  private static buildMethods(
    ws: Worksheet,
    input: HistorialCobrosInput,
    m: string,
    lRow: number,
    start: number,
  ): number {
    this.formatHeaderRow(ws, start, [
      "Resumen por Medio de Pago",
      "Operaciones",
      "Monto Total ($)",
    ]);
    const medios: string[] = Array.from(
      new Set(
        input.movimientos
          .map((x: MovimientoCobroItem) => x.medio)
          .filter((x: string) => Boolean(x) && x !== "-"),
      ),
    );
    let row = start + 1;
    medios.forEach((medio: string, i: number) => {
      this.writeMetricRow(
        ws,
        row,
        medio,
        { formula: `=COUNTIF('${m}'!G7:G${lRow}, "${medio}")` },
        {
          formula: `=SUMIFS('${m}'!I7:I${lRow}, '${m}'!G7:G${lRow}, "${medio}")`,
        },
        i % 2 === 1,
      );
      row++;
    });
    this.formatTotalRow(
      ws,
      row,
      "Total por Medios de Pago",
      `C${start + 1}:C${row - 1}`,
      `D${start + 1}:D${row - 1}`,
    );
    return row;
  }

  private static buildClients(
    ws: Worksheet,
    input: HistorialCobrosInput,
    m: string,
    lRow: number,
    start: number,
  ): void {
    this.formatHeaderRow(ws, start, [
      "Ranking por Cliente",
      "N° Cobros",
      "Total Aportado ($)",
    ]);
    const totals = new Map<string, number>();
    input.movimientos.forEach((x: MovimientoCobroItem) => {
      if (x.cliente)
        totals.set(x.cliente, (totals.get(x.cliente) || 0) + x.valor);
    });
    const sorted = Array.from(totals.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([name]) => name);
    let row = start + 1;
    sorted.forEach((client: string, i: number) => {
      this.writeMetricRow(
        ws,
        row,
        client,
        { formula: `=COUNTIF('${m}'!D7:D${lRow}, "${client}")` },
        {
          formula: `=SUMIFS('${m}'!I7:I${lRow}, '${m}'!D7:D${lRow}, "${client}")`,
        },
        i % 2 === 1,
      );
      row++;
    });
    this.formatTotalRow(
      ws,
      row,
      "Total por Clientes",
      `C${start + 1}:C${row - 1}`,
      `D${start + 1}:D${row - 1}`,
    );
  }

  private static formatHeaderRow(
    ws: Worksheet,
    row: number,
    cols: string[],
  ): void {
    const r = ws.getRow(row);
    r.height = 22;
    cols.forEach((h, idx) => {
      const c = ws.getCell(`${String.fromCharCode(66 + idx)}${row}`);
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
        horizontal: idx === 0 ? "left" : "right",
      };
    });
  }

  private static writeMetricRow(
    ws: Worksheet,
    row: number,
    label: string,
    formulaCount: CellValue,
    formulaSum: CellValue,
    isAlt: boolean,
  ): void {
    const cB = ws.getCell(`B${row}`);
    const cC = ws.getCell(`C${row}`);
    const cD = ws.getCell(`D${row}`);
    cB.value = label;
    cC.value = formulaCount;
    cC.numFmt = "#,##0";
    cD.value = formulaSum;
    cD.numFmt = NUM_FMT;
    [cB, cC, cD].forEach((c, idx) => {
      c.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: isAlt ? ZEBRA_BG : "FFFFFFFF" },
      };
      c.font = { name: "Segoe UI", size: 9.5, color: { argb: TITLE_DARK } };
      c.alignment = {
        vertical: "middle",
        horizontal: idx === 0 ? "left" : "right",
      };
      c.border = {
        top: { style: "thin", color: { argb: BORDER_COLOR } },
        bottom: { style: "thin", color: { argb: BORDER_COLOR } },
      };
    });
  }

  private static formatTotalRow(
    ws: Worksheet,
    row: number,
    label: string,
    rangeC: string,
    rangeD: string,
  ): void {
    const cB = ws.getCell(`B${row}`);
    const cC = ws.getCell(`C${row}`);
    const cD = ws.getCell(`D${row}`);
    cB.value = label;
    cC.value = { formula: `=SUM(${rangeC})` };
    cC.numFmt = "#,##0";
    cD.value = { formula: `=SUM(${rangeD})` };
    cD.numFmt = NUM_FMT;
    [cB, cC, cD].forEach((c, idx) => {
      c.fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: SOFT_BLUE },
      };
      c.font = {
        name: "Segoe UI",
        size: 9.5,
        bold: true,
        color: { argb: TITLE_DARK },
      };
      c.alignment = {
        vertical: "middle",
        horizontal: idx === 0 ? "left" : "right",
      };
      c.border = {
        top: { style: "medium", color: { argb: NAVY } },
        bottom: { style: "double", color: { argb: NAVY } },
      };
    });
  }
}
