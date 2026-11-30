import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsInt, IsOptional, IsString, Max, Min } from "class-validator";

export class ExportHistorialCobrosQueryDto {
  @ApiPropertyOptional({
    description: "Nombre de la entidad bancaria",
    default: "Banco Pichincha",
  })
  @IsOptional()
  @IsString()
  banco?: string;

  @ApiPropertyOptional({
    description: "Tipo de cuenta bancaria",
    default: "Corriente",
  })
  @IsOptional()
  @IsString()
  tipoCuenta?: string;

  @ApiPropertyOptional({
    description: "Ultimos 4 dígitos de la cuenta",
    default: "4521",
  })
  @IsOptional()
  @IsString()
  ultimos4?: string;

  @ApiPropertyOptional({ description: "Mes del reporte (1 - 12)", default: 11 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(12)
  mes?: number;

  @ApiPropertyOptional({ description: "Año del reporte", default: 2026 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(2000)
  anio?: number;
}
