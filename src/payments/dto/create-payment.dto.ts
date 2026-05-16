import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { ConceptoPago, EstadoPago, MedioPago } from '@prisma/client';
import { Type } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty()
  @IsString()
  usuarioId: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  membresiaId?: string;

  @ApiProperty({ enum: ConceptoPago })
  @IsEnum(ConceptoPago)
  concepto: ConceptoPago;

  @ApiProperty()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  monto: number;

  @ApiProperty({ enum: MedioPago })
  @IsEnum(MedioPago)
  medioPago: MedioPago;

  @ApiPropertyOptional({ enum: EstadoPago })
  @IsOptional()
  @IsEnum(EstadoPago)
  estado?: EstadoPago;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referenciaExterna?: string;
}
