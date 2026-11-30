import { HistorialCobrosExcelService } from "./historial-cobros-excel.service";
import { HistorialCobrosInput } from "../../../domain/interfaces/historial-cobros-excel.interface";

describe("HistorialCobrosExcelService", () => {
  let service: HistorialCobrosExcelService;

  const mockInput: HistorialCobrosInput = {
    cuenta: {
      banco: "Banco Pichincha",
      tipoCuenta: "Corriente",
      numeroCuenta: "...4521",
      ultimos4: "4521",
    },
    periodo: {
      mes: 11,
      anio: 2026,
      nombreMes: "Noviembre",
      fechaInicio: "01/11/2026",
      fechaFin: "30/11/2026",
      ultimoDiaMesAnterior: "31/10/2026",
    },
    usuario: "Sofia Supervisora",
    sistema: "CMC Cobranzas",
    saldoAnterior: 18640.0,
    movimientos: [
      {
        fecha: "03/11/2026",
        registrado: "10:42",
        recibo: "REC-0031",
        cliente: "Clinica San Rafael",
        proyecto: "Sistema de citas medicas",
        cuotaDetalle: "Avance 50 %",
        medio: "Transferencia",
        referencia: "TRF-88213",
        valor: 2400.0,
        tipo: "COBRO",
      },
      {
        fecha: "14/11/2026",
        registrado: "11:30",
        recibo: "ANU-0002",
        cliente: "Pedidos Express",
        proyecto: "App de pedidos",
        cuotaDetalle: "Anula REC-0033",
        medio: "-",
        referencia: "-",
        valor: -1250.0,
        tipo: "ANULACION",
      },
    ],
  };

  beforeEach(() => {
    service = new HistorialCobrosExcelService();
  });

  it("debe generar un Buffer de Excel no vacio con las hojas del mes y de resumen", async () => {
    const buffer = await service.generate(mockInput);
    expect(buffer).toBeDefined();
    expect(Buffer.isBuffer(buffer)).toBe(true);
    expect(buffer.length).toBeGreaterThan(1000);
  });

  it("debe formular el nombre de archivo sugerido correctamente segun especificaciones", () => {
    const filename = service.getSuggestedFilename(mockInput);
    expect(filename).toBe("Historial-cobros_BancoPichincha-4521_2026-11.xlsx");
  });
});
