import { ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoAlumno, ModoEntrenamiento, NivelEntrenamiento } from '@prisma/client';
import { IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdateStudentDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  documento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaNacimiento?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  objetivo?: string;

  @ApiPropertyOptional({ enum: NivelEntrenamiento })
  @IsOptional()
  @IsEnum(NivelEntrenamiento)
  nivelEntrenamiento?: NivelEntrenamiento;

  @ApiPropertyOptional({ enum: ModoEntrenamiento })
  @IsOptional()
  @IsEnum(ModoEntrenamiento)
  modoEntrenamiento?: ModoEntrenamiento;

  @ApiPropertyOptional({ enum: EstadoAlumno })
  @IsOptional()
  @IsEnum(EstadoAlumno)
  estado?: EstadoAlumno;
}
