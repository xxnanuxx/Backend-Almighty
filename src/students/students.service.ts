import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoAlumnoEntrenador, EstadoMembresia, EstadoOperativoEntrenador, EstadoValidacionEntrenador, RolUsuario, TipoPlan } from '@prisma/client';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateStudentDto } from './dto/update-student.dto';

@Injectable()
export class StudentsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.alumno.findMany({ skip, take, include: { usuario: true }, orderBy: { usuarioId: 'asc' } }),
      this.prisma.alumno.count(),
    ]);
    return { items, total };
  }

  async findOne(id: string) {
    const student = await this.prisma.alumno.findUnique({
      where: { usuarioId: id },
      include: { usuario: true, entrenadores: { where: { estado: EstadoAlumnoEntrenador.ACTIVA } } },
    });
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }

  async update(id: string, dto: UpdateStudentDto, user: AuthUser) {
    if (user.rol === RolUsuario.STUDENT && user.sub !== id) {
      throw new ForbiddenException('Cannot update another student profile');
    }
    await this.findOne(id);
    return this.prisma.alumno.update({
      where: { usuarioId: id },
      data: {
        documento: dto.documento,
        fechaNacimiento: dto.fechaNacimiento ? new Date(dto.fechaNacimiento) : undefined,
        objetivo: dto.objetivo,
        nivelEntrenamiento: dto.nivelEntrenamiento,
        modoEntrenamiento: dto.modoEntrenamiento,
        estado: dto.estado,
      },
    });
  }

  async assignTrainer(alumnoId: string, entrenadorId: string) {
    const activeAssociation = await this.prisma.alumnoEntrenador.findFirst({
      where: { alumnoId, estado: EstadoAlumnoEntrenador.ACTIVA },
    });
    if (activeAssociation) throw new BadRequestException('Student already has an active trainer');

    const trainer = await this.prisma.entrenador.findUnique({ where: { usuarioId: entrenadorId } });
    if (!trainer) throw new NotFoundException('Trainer not found');
    if (trainer.estadoValidacion !== EstadoValidacionEntrenador.APROBADO || trainer.estadoOperativo !== EstadoOperativoEntrenador.ACTIVO) {
      throw new ForbiddenException('Trainer must be approved and operational');
    }

    const membership = await this.prisma.membresia.findFirst({
      where: {
        usuarioId: entrenadorId,
        estado: EstadoMembresia.ACTIVA,
        fechaVencimiento: { gte: new Date() },
        plan: { tipoPlan: TipoPlan.ENTRENADOR },
      },
      include: { plan: true },
    });
    if (!membership) throw new ForbiddenException('Trainer must have an active trainer membership');

    const currentStudents = await this.prisma.alumnoEntrenador.count({
      where: { entrenadorId, estado: EstadoAlumnoEntrenador.ACTIVA },
    });
    const maxStudents = membership.plan.cantidadMaxAlumnos ?? 0;
    if (maxStudents > 0 && currentStudents >= maxStudents) {
      throw new BadRequestException('Trainer reached max students allowed by plan');
    }

    return this.prisma.alumnoEntrenador.create({
      data: { alumnoId, entrenadorId },
    });
  }

  async unassignTrainer(alumnoId: string) {
    const active = await this.prisma.alumnoEntrenador.findFirst({
      where: { alumnoId, estado: EstadoAlumnoEntrenador.ACTIVA },
    });
    if (!active) throw new NotFoundException('Active trainer association not found');

    return this.prisma.alumnoEntrenador.update({
      where: {
        alumnoId_entrenadorId_fechaInicio: {
          alumnoId: active.alumnoId,
          entrenadorId: active.entrenadorId,
          fechaInicio: active.fechaInicio,
        },
      },
      data: { estado: EstadoAlumnoEntrenador.FINALIZADA, fechaFin: new Date() },
    });
  }
}
