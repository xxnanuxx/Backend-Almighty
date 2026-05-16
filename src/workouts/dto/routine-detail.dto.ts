import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Min } from 'class-validator';

export class RoutineDetailDto {
  @ApiProperty()
  @IsString()
  ejercicioId: string;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  dia: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  orden: number;

  @ApiProperty()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  series: number;

  @ApiProperty()
  @IsString()
  repeticiones: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  pesoSugerido?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  descanso?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  observaciones?: string;
}
