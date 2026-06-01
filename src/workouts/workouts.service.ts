import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoAlumnoEntrenador, ModoEntrenamiento, OrigenRutina, RolUsuario } from '@prisma/client';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRoutineDto } from './dto/create-routine.dto';
import { UpdateRoutineDto } from './dto/update-routine.dto';

@Injectable()
export class WorkoutsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateRoutineDto, user: AuthUser) {
    await this.assertCanWriteRoutine(dto.alumnoId, dto.origen, user, false);
    return this.prisma.rutina.create({
      data: {
        alumnoId: dto.alumnoId,
        entrenadorId: dto.entrenadorId,
        origen: dto.origen,
        nombre: dto.nombre,
        objetivo: dto.objetivo,
        fechaInicio: dto.fechaInicio ? new Date(dto.fechaInicio) : undefined,
        fechaFin: dto.fechaFin ? new Date(dto.fechaFin) : undefined,
        estado: dto.estado,
        observaciones: dto.observaciones,
        detalles: dto.detalles?.length ? { create: dto.detalles } : undefined,
      },
      include: { detalles: true },
    });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.rutina.findMany({ skip, take, include: { detalles: true }, orderBy: { id: 'desc' } }),
      this.prisma.rutina.count(),
    ]);
    return { items, total };
  }

  async findOne(id: string) {
    const routine = await this.prisma.rutina.findUnique({ where: { id }, include: { detalles: true } });
    if (!routine) throw new NotFoundException('Routine not found');
    return routine;
  }

  async update(id: string, dto: UpdateRoutineDto, user: AuthUser) {
    const routine = await this.findOne(id);
    await this.assertCanWriteRoutine(routine.alumnoId, routine.origen, user, true);
    return this.prisma.rutina.update({
      where: { id },
      data: {
        nombre: dto.nombre,
        objetivo: dto.objetivo,
        fechaInicio: dto.fechaInicio ? new Date(dto.fechaInicio) : undefined,
        fechaFin: dto.fechaFin ? new Date(dto.fechaFin) : undefined,
        estado: dto.estado,
        observaciones: dto.observaciones,
      },
      include: { detalles: true },
    });
  }

  private async assertCanWriteRoutine(alumnoId: string, origen: OrigenRutina, user: AuthUser, editing: boolean) {
    if (user.rol === RolUsuario.ADMIN) return;
    const student = await this.prisma.alumno.findUnique({ where: { usuarioId: alumnoId } });
    if (!student) throw new NotFoundException('Student not found');

    if (user.rol === RolUsuario.TRAINER) {
      if (origen !== OrigenRutina.ENTRENADOR) throw new ForbiddenException('Trainer routines must have trainer origin');
      const association = await this.prisma.alumnoEntrenador.findFirst({
        where: { alumnoId, entrenadorId: user.sub, estado: EstadoAlumnoEntrenador.ACTIVA },
      });
      if (!association) throw new ForbiddenException('Trainer is not assigned to this student');
      return;
    }

    if (user.sub !== alumnoId) throw new ForbiddenException('Cannot manage routines for another student');
    if (student.modoEntrenamiento === ModoEntrenamiento.CON_ENTRENADOR && origen === OrigenRutina.ENTRENADOR && editing) {
      throw new ForbiddenException('Student with trainer mode cannot edit trainer-created routines');
    }
    if (origen !== OrigenRutina.ALUMNO_MANUAL && origen !== OrigenRutina.IA) {
      throw new ForbiddenException('Self-managed students can only create manual or AI routines');
    }
  }
}
