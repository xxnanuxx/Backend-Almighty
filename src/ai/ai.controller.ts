import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { AiService } from './ai.service';
import { GenerateRoutineDto } from './dto/generate-routine.dto';

@ApiTags('ai')
@ApiBearerAuth()
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('routines/generate')
  generateRoutine(@Body() dto: GenerateRoutineDto, @CurrentUser() user: AuthUser) {
    return this.aiService.generateRoutine(dto.alumnoId, user);
  }
}
