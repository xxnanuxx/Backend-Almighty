import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { TipoPlan } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePlanDto {
  @ApiProperty()
  @IsString()
  nombre: string;

  @ApiProperty({ enum: TipoPlan })
  @IsEnum(TipoPlan)
  tipoPlan: TipoPlan;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  precio: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  duracionDias: number;

  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  cantidadMaxAlumnos?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}
