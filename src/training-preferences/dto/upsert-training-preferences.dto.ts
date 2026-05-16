import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NivelEntrenamiento } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsEnum, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class UpsertTrainingPreferencesDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  objetivo?: string;

  @ApiProperty({ enum: NivelEntrenamiento })
  @IsEnum(NivelEntrenamiento)
  nivel: NivelEntrenamiento;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  diasPorSemana: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(15)
  duracionSesionMinutos: number;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  lesiones?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  limitaciones?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  musculosPrioritarios?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  ejerciciosEvitar?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  equipamientoDisponible?: string[];
}
