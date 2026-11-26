export interface AuditLogItem {
  id: string;
  fechaHora: Date;
  usuarioId?: string | null;
  modulo: string;
  accion: string;
  entidadTipo: string;
  entidadId: string;
  resultado: string;
  detalles?: any;
  ipAddress?: string | null;
  usuario?: {
    id: string;
    username: string;
    nombre: string;
    rol: string;
  } | null;
}
