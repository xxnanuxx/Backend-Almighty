import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoRutina, OrigenRutina } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsArray, IsDateString, IsEnum, IsOptional, IsString, ValidateNested } from 'class-validator';
import { RoutineDetailDto } from './routine-detail.dto';

export class CreateRoutineDto {
  @ApiProperty()
  @IsString()
  alumnoId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  entrenadorId?: string;

  @ApiProperty({ enum: OrigenRutina })
  @IsEnum(OrigenRutina)
  origen: OrigenRutina;

  @ApiProperty()
  @IsString()
  nombre: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  objetivo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaInicio?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaFin?: string;

  @ApiPropertyOptional({ enum: EstadoRutina })
  @IsOptional()
  @IsEnum(EstadoRutina)
  estado?: EstadoRutina;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;

  @ApiPropertyOptional({ type: [RoutineDetailDto] })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => RoutineDetailDto)
  detalles?: RoutineDetailDto[];
}
