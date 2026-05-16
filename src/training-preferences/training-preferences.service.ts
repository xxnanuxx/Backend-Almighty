import { ForbiddenException, Injectable } from '@nestjs/common';
import { RolUsuario } from '@prisma/client';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { UpsertTrainingPreferencesDto } from './dto/upsert-training-preferences.dto';

@Injectable()
export class TrainingPreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  findOne(alumnoId: string) {
    return this.prisma.preferenciaEntrenamiento.findUnique({ where: { alumnoId } });
  }

  upsert(alumnoId: string, dto: UpsertTrainingPreferencesDto, user: AuthUser) {
    if (user.rol === RolUsuario.STUDENT && user.sub !== alumnoId) {
      throw new ForbiddenException('Cannot manage preferences for another student');
    }

    return this.prisma.preferenciaEntrenamiento.upsert({
      where: { alumnoId },
      create: { alumnoId, ...dto },
      update: dto,
    });
  }
}
