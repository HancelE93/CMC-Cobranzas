import { AuditLogItem } from '../types/audit-log.type';

export const AUDIT_REPOSITORY = Symbol('AUDIT_REPOSITORY');

export interface AuditRepositoryPort {
  create(data: {
    usuarioId?: string;
    modulo: string;
    accion: string;
    entidadTipo: string;
    entidadId: string;
    resultado?: string;
    detalles?: any;
    ipAddress?: string;
  }): Promise<AuditLogItem>;

  findAll(params: {
    modulo?: string;
    accion?: string;
    usuarioId?: string;
    skip?: number;
    take?: number;
  }): Promise<{ items: AuditLogItem[]; total: number }>;
}
