import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../../context/database/prisma.service';
import { AuditRepositoryPort } from '../../domain/interfaces/audit-repository.port';
import { AuditLogItem } from '../../domain/types/audit-log.type';

@Injectable()
export class PrismaAuditRepository implements AuditRepositoryPort {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: {
    usuarioId?: string;
    modulo: string;
    accion: string;
    entidadTipo: string;
    entidadId: string;
    resultado?: string;
    detalles?: any;
    ipAddress?: string;
  }): Promise<AuditLogItem> {
    const item = await this.prisma.auditLog.create({
      data: {
        usuarioId: data.usuarioId || null,
        modulo: data.modulo,
        accion: data.accion,
        entidadTipo: data.entidadTipo,
        entidadId: data.entidadId,
        resultado: data.resultado || 'exitoso',
        detalles: data.detalles || undefined,
        ipAddress: data.ipAddress || null,
      },
      include: {
        usuario: {
          select: {
            id: true,
            username: true,
            nombre: true,
            rol: true,
          },
        },
      },
    });

    return item as unknown as AuditLogItem;
  }

  async findAll(params: {
    modulo?: string;
    accion?: string;
    usuarioId?: string;
    skip?: number;
    take?: number;
  }): Promise<{ items: AuditLogItem[]; total: number }> {
    const where: any = {};
    if (params.modulo) where.modulo = params.modulo;
    if (params.accion) where.accion = params.accion;
    if (params.usuarioId) where.usuarioId = params.usuarioId;

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
        skip: params.skip || 0,
        take: params.take || 50,
        orderBy: { fechaHora: 'desc' },
        include: {
          usuario: {
            select: {
              id: true,
              username: true,
              nombre: true,
              rol: true,
            },
          },
        },
      }),
      this.prisma.auditLog.count({ where }),
    ]);

    return { items: items as unknown as AuditLogItem[], total };
  }
}
