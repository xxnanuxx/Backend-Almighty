import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class CreateCheckinDto {
  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  usuarioId?: string;
}
