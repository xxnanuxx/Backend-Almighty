import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AiModule } from './ai/ai.module';
import { AdminsModule } from './admins/admins.module';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { ConfigModule } from './config/config.module';
import { CheckinsModule } from './checkins/checkins.module';
import { ExercisesModule } from './exercises/exercises.module';
import { MembershipsModule } from './memberships/memberships.module';
import { PaymentsModule } from './payments/payments.module';
import { PlansModule } from './plans/plans.module';
import { PrismaModule } from './prisma/prisma.module';
import { StudentsModule } from './students/students.module';
import { TrainersModule } from './trainers/trainers.module';
import { TrainingPreferencesModule } from './training-preferences/training-preferences.module';
import { UsersModule } from './users/users.module';
import { WorkoutsModule } from './workouts/workouts.module';

@Module({
  imports: [
    ConfigModule,
    PrismaModule,
    UsersModule,
    AdminsModule,
    AuthModule,
    StudentsModule,
    TrainersModule,
    PlansModule,
    MembershipsModule,
    PaymentsModule,
    CheckinsModule,
    ExercisesModule,
    WorkoutsModule,
    TrainingPreferencesModule,
    AiModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule {}
