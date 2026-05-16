import { ApiPropertyOptional } from '@nestjs/swagger';
import { EstadoPago } from '@prisma/client';
import { IsEnum, IsOptional, IsString } from 'class-validator';

export class UpdatePaymentDto {
  @ApiPropertyOptional({ enum: EstadoPago })
  @IsOptional()
  @IsEnum(EstadoPago)
  estado?: EstadoPago;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referenciaExterna?: string;
}
