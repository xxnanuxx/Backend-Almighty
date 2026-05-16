import { ApiProperty } from '@nestjs/swagger';
import { IsString } from 'class-validator';

export class GenerateRoutineDto {
  @ApiProperty()
  @IsString()
  alumnoId: string;
}
