import { BadRequestException, ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoOperativoEntrenador, EstadoValidacionEntrenador, RolUsuario } from '@prisma/client';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateTrainerDto } from './dto/update-trainer.dto';

@Injectable()
export class TrainersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.entrenador.findMany({ skip, take, include: { usuario: true }, orderBy: { fechaSolicitud: 'desc' } }),
      this.prisma.entrenador.count(),
    ]);
    return { items, total };
  }

  async findOne(id: string) {
    const trainer = await this.prisma.entrenador.findUnique({
      where: { usuarioId: id },
      include: { usuario: true, alumnos: true },
    });
    if (!trainer) throw new NotFoundException('Trainer not found');
    return trainer;
  }

  async update(id: string, dto: UpdateTrainerDto, user: AuthUser) {
    await this.findOne(id);
    if (user.rol === RolUsuario.TRAINER) {
      if (user.sub !== id) throw new ForbiddenException('Cannot update another trainer profile');
      if (dto.estadoValidacion || dto.estadoOperativo) {
        throw new ForbiddenException('Only admins can change trainer validation or operational states');
      }
    }

    const current = await this.prisma.entrenador.findUnique({ where: { usuarioId: id } });
    const nextValidation = dto.estadoValidacion ?? current?.estadoValidacion;
    if (dto.estadoOperativo === EstadoOperativoEntrenador.ACTIVO && nextValidation !== EstadoValidacionEntrenador.APROBADO) {
      throw new BadRequestException('Trainer must be approved before operating');
    }

    return this.prisma.entrenador.update({
      where: { usuarioId: id },
      data: {
        especialidad: dto.especialidad,
        descripcion: dto.descripcion,
        certificadoUrl: dto.certificadoUrl,
        estadoValidacion: dto.estadoValidacion,
        estadoOperativo: dto.estadoOperativo,
        fechaAprobacion: dto.estadoValidacion === EstadoValidacionEntrenador.APROBADO ? new Date() : undefined,
        aprobadoPorUsuarioId: dto.estadoValidacion === EstadoValidacionEntrenador.APROBADO ? user.sub : undefined,
      },
    });
  }
}
