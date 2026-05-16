import { BadRequestException, Injectable } from '@nestjs/common';
import { EstadoRutina, OrigenRutina, RolUsuario } from '@prisma/client';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { TrainingPreferencesService } from '../training-preferences/training-preferences.service';
import { WorkoutsService } from '../workouts/workouts.service';

@Injectable()
export class AiService {
  constructor(
    private readonly preferencesService: TrainingPreferencesService,
    private readonly workoutsService: WorkoutsService,
  ) {}

  async generateRoutine(alumnoId: string, user: AuthUser) {
    if (user.rol === RolUsuario.STUDENT && user.sub !== alumnoId) {
      throw new BadRequestException('Cannot generate routine for another student');
    }

    const preferences = await this.preferencesService.findOne(alumnoId);
    if (!preferences) throw new BadRequestException('Training preferences are required for AI routine generation');

    return this.workoutsService.create(
      {
        alumnoId,
        origen: OrigenRutina.IA,
        nombre: `AI routine - ${preferences.objetivo ?? 'general fitness'}`,
        objetivo: preferences.objetivo ?? undefined,
        estado: EstadoRutina.BORRADOR,
        observaciones: 'Generated placeholder. Connect an approved AI provider behind this service before production automation.',
        detalles: [],
      },
      user,
    );
  }
}
