import { Body, Controller, Get, Param, Put } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { UpsertTrainingPreferencesDto } from './dto/upsert-training-preferences.dto';
import { TrainingPreferencesService } from './training-preferences.service';

@ApiTags('training-preferences')
@ApiBearerAuth()
@Controller('training-preferences')
export class TrainingPreferencesController {
  constructor(private readonly preferencesService: TrainingPreferencesService) {}

  @Get(':alumnoId')
  findOne(@Param('alumnoId') alumnoId: string) {
    return this.preferencesService.findOne(alumnoId);
  }

  @Put(':alumnoId')
  upsert(@Param('alumnoId') alumnoId: string, @Body() dto: UpsertTrainingPreferencesDto, @CurrentUser() user: AuthUser) {
    return this.preferencesService.upsert(alumnoId, dto, user);
  }
}
