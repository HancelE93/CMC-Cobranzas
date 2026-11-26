import { Body, Controller, Get, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../../../common/guards/jwt-auth.guard';
import { AuditQueryDto } from '../dtos/audit-query.dto';
import { CreateAuditLogDto } from '../dtos/create-audit.dto';
import { FindAuditLogsUseCase } from '../../application/use-cases/find-audit-logs.use-case';
import { CreateAuditLogUseCase } from '../../application/use-cases/create-audit-log.use-case';

@ApiTags('Audit')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('audit')
export class AuditController {
  constructor(
    private readonly findAuditLogsUseCase: FindAuditLogsUseCase,
    private readonly createAuditLogUseCase: CreateAuditLogUseCase,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Consultar bitácora de auditoría con filtros' })
  @ApiResponse({ status: 200, description: 'Listado de eventos de auditoría' })
  async findAll(@Query() query: AuditQueryDto) {
    return this.findAuditLogsUseCase.execute(query);
  }

  @Post()
  @ApiOperation({ summary: 'Registrar un evento en la bitácora de auditoría' })
  @ApiResponse({ status: 201, description: 'Evento registrado con éxito' })
  async create(@Body() dto: CreateAuditLogDto) {
    return this.createAuditLogUseCase.execute(dto);
  }
}
