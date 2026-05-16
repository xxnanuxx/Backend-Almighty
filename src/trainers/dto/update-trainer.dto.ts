import { ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoOperativoEntrenador, EstadoValidacionEntrenador } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateTrainerDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  especialidad?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descripcion?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  certificadoUrl?: string;

  @ApiPropertyOptional({ enum: EstadoValidacionEntrenador })
  @IsOptional()
  @IsEnum(EstadoValidacionEntrenador)
  estadoValidacion?: EstadoValidacionEntrenador;

  @ApiPropertyOptional({ enum: EstadoOperativoEntrenador })
  @IsOptional()
  @IsEnum(EstadoOperativoEntrenador)
  estadoOperativo?: EstadoOperativoEntrenador;
}
