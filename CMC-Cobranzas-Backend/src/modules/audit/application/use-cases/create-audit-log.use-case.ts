import { Inject, Injectable } from '@nestjs/common';
import { AUDIT_REPOSITORY, AuditRepositoryPort } from '../../domain/interfaces/audit-repository.port';
import { CreateAuditLogDto } from '../../api/dtos/create-audit.dto';

@Injectable()
export class CreateAuditLogUseCase {
  constructor(
    @Inject(AUDIT_REPOSITORY)
    private readonly auditRepository: AuditRepositoryPort,
  ) {}

  async execute(dto: CreateAuditLogDto) {
    return this.auditRepository.create(dto);
  }
}
