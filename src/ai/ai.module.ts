import { Module } from '@nestjs/common';
import { TrainingPreferencesModule } from '../training-preferences/training-preferences.module';
import { WorkoutsModule } from '../workouts/workouts.module';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';

@Module({
  imports: [TrainingPreferencesModule, WorkoutsModule],
  controllers: [AiController],
  providers: [AiService],
})
export class AiModule {}
