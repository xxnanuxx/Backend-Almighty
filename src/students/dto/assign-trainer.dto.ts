import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class AssignTrainerDto {
  @ApiProperty()
  @IsString()
  entrenadorId: string;
}
