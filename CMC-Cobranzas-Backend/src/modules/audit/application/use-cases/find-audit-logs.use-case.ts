import { Inject, Injectable } from '@nestjs/common';
import { AUDIT_REPOSITORY, AuditRepositoryPort } from '../../domain/interfaces/audit-repository.port';
import { AuditQueryDto } from '../../api/dtos/audit-query.dto';

@Injectable()
export class FindAuditLogsUseCase {
  constructor(
    @Inject(AUDIT_REPOSITORY)
    private readonly auditRepository: AuditRepositoryPort,
  ) {}

  async execute(query: AuditQueryDto) {
    return this.auditRepository.findAll({
      modulo: query.modulo,
      accion: query.accion,
      usuarioId: query.usuarioId,
      skip: query.skip,
      take: query.take,
    });
  }
}
