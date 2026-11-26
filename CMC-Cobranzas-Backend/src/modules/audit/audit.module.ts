import { Module } from '@nestjs/common';
import { PrismaModule } from '../../context/database/prisma.module';
import { AuditController } from './api/controllers/audit.controller';
import { AUDIT_REPOSITORY } from './domain/interfaces/audit-repository.port';
import { PrismaAuditRepository } from './infrastructure/repositories/prisma-audit.repository';
import { FindAuditLogsUseCase } from './application/use-cases/find-audit-logs.use-case';
import { CreateAuditLogUseCase } from './application/use-cases/create-audit-log.use-case';

@Module({
  imports: [PrismaModule],
  controllers: [AuditController],
  providers: [
    {
      provide: AUDIT_REPOSITORY,
      useClass: PrismaAuditRepository,
    },
    FindAuditLogsUseCase,
    CreateAuditLogUseCase,
  ],
  exports: [AUDIT_REPOSITORY, FindAuditLogsUseCase, CreateAuditLogUseCase],
})
export class AuditModule {}
