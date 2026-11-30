import { Injectable, Logger } from "@nestjs/common";
import * as ExcelJS from "exceljs";
import * as fs from "fs";
import * as path from "path";
import { HistorialCobrosInput } from "../../../domain/interfaces/historial-cobros-excel.interface";
import { HistorialCobrosMonthlySheetBuilder } from "./historial-cobros-monthly-sheet.builder";
import { HistorialCobrosSummarySheetBuilder } from "./historial-cobros-summary-sheet.builder";

@Injectable()
export class HistorialCobrosExcelService {
  private readonly logger = new Logger(HistorialCobrosExcelService.name);

  async generate(input: HistorialCobrosInput): Promise<Buffer> {
    const workbook = new ExcelJS.Workbook();
    workbook.creator = input.sistema || "CMC Cobranzas";
    workbook.created = new Date();

    const monthSheetName = `${input.periodo.nombreMes} ${input.periodo.anio}`;
    const monthWs = workbook.addWorksheet(monthSheetName, {
      views: [{ showGridLines: true, state: "frozen", ySplit: 6 }],
    });

    const logoId = this.tryAttachLogo(workbook);
    const logoPos: ExcelJS.ImagePosition & { editAs?: string } = {
      tl: { col: 0.65, row: 0.38 },
      ext: { width: 192, height: 60 },
      editAs: "oneCell",
    };
    if (logoId !== null) {
      monthWs.addImage(logoId, logoPos);
    }

    HistorialCobrosMonthlySheetBuilder.build(monthWs, input);

    const lastDataRow = Math.max(6, 6 + input.movimientos.length);
    const summaryWs = workbook.addWorksheet("Resumen", {
      views: [{ showGridLines: true }],
    });

    if (logoId !== null) {
      summaryWs.addImage(logoId, logoPos);
    }

    HistorialCobrosSummarySheetBuilder.build(
      summaryWs,
      input,
      monthSheetName,
      lastDataRow,
    );

    const buffer = await workbook.xlsx.writeBuffer();
    return Buffer.from(buffer);
  }

  getSuggestedFilename(input: HistorialCobrosInput): string {
    const pad = (n: number) => String(n).padStart(2, "0");
    const sanitizedBank = input.cuenta.banco.replace(/[^a-zA-Z0-9]/g, "");
    const ym = `${input.periodo.anio}-${pad(input.periodo.mes)}`;
    return `Historial-cobros_${sanitizedBank}-${input.cuenta.ultimos4}_${ym}.xlsx`;
  }

  private tryAttachLogo(workbook: ExcelJS.Workbook): number | null {
    try {
      const candidates = [
        path.resolve(process.cwd(), "assets", "logo.png"),
        path.resolve(process.cwd(), "assets", "logo.jpg"),
        path.resolve(__dirname, "../../../../..", "assets", "logo.png"),
      ];
      for (const candidate of candidates) {
        if (fs.existsSync(candidate)) {
          const extension = path.extname(candidate).replace(".", "") as
            "png" | "jpeg";
          return workbook.addImage({
            filename: candidate,
            extension: extension === "jpeg" ? "jpeg" : "png",
          });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      this.logger.warn(`No se pudo cargar el logo corporativo: ${msg}`);
    }
    return null;
  }
}
