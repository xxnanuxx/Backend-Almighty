import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { NivelEntrenamiento } from '@prisma/client';
import { IsDateString, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';

class RegisterBaseDto {
  @ApiProperty()
  @IsString()
  nombre: string;

  @ApiProperty()
  @IsString()
  apellido: string;

  @ApiProperty()
  @IsEmail()
  email: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  telefono?: string;

  @ApiProperty({ minLength: 8 })
  @IsString()
  @MinLength(8)
  password: string;
}

export class RegisterStudentDto extends RegisterBaseDto {
  @ApiProperty()
  @IsString()
  documento: string;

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
}

export class RegisterTrainerDto extends RegisterBaseDto {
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
}
