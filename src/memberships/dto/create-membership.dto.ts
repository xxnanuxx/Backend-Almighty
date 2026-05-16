import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoMembresia, TipoMembresia } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsBoolean, IsDateString, IsEnum, IsOptional, IsString } from 'class-validator';

export class CreateMembershipDto {
  @ApiProperty()
  @IsString()
  usuarioId: string;

  @ApiProperty()
  @IsString()
  planId: string;

  @ApiProperty({ enum: TipoMembresia })
  @IsEnum(TipoMembresia)
  tipoMembresia: TipoMembresia;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  fechaInicio?: string;

  @ApiPropertyOptional({ enum: EstadoMembresia })
  @IsOptional()
  @IsEnum(EstadoMembresia)
  estado?: EstadoMembresia;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @Type(() => Boolean)
  @IsBoolean()
  renovacionAutomatica?: boolean;
}
