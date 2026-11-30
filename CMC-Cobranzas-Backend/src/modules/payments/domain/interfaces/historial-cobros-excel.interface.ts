export interface CuentaBancariaInfo {
  banco: string;
  tipoCuenta: string;
  numeroCuenta: string;
  ultimos4: string;
}

export interface PeriodoInfo {
  mes: number;
  anio: number;
  nombreMes: string;
  fechaInicio: string;
  fechaFin: string;
  ultimoDiaMesAnterior: string;
}

export type TipoMovimientoCobro = "COBRO" | "ANULACION";

export interface MovimientoCobroItem {
  fecha: string;
  registrado: string;
  recibo: string;
  cliente: string;
  proyecto: string;
  cuotaDetalle: string;
  medio: string;
  referencia: string;
  valor: number;
  tipo: TipoMovimientoCobro;
}

export interface HistorialCobrosInput {
  cuenta: CuentaBancariaInfo;
  periodo: PeriodoInfo;
  usuario: string;
  sistema?: string;
  saldoAnterior: number;
  movimientos: MovimientoCobroItem[];
}
