import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateAuditLogDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  usuarioId?: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  modulo!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  accion!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entidadTipo!: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  entidadId!: string;

  @ApiPropertyOptional({ default: 'exitoso' })
  @IsOptional()
  @IsString()
  resultado?: string;

  @ApiPropertyOptional()
  @IsOptional()
  detalles?: any;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;
}
