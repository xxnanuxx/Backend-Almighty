import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { EstadoMembresia, TipoPlan } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateMembershipDto } from './dto/create-membership.dto';
import { UpdateMembershipDto } from './dto/update-membership.dto';

@Injectable()
export class MembershipsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateMembershipDto) {
    const plan = await this.prisma.plan.findUnique({ where: { id: dto.planId } });
    if (!plan || !plan.activo) throw new BadRequestException('Plan is not available');

    const fechaInicio = dto.fechaInicio ? new Date(dto.fechaInicio) : new Date();
    const duracionDias = plan.tipoPlan === TipoPlan.PASE_DIARIO ? 1 : plan.duracionDias;
    const fechaVencimiento = new Date(fechaInicio);
    fechaVencimiento.setDate(fechaVencimiento.getDate() + duracionDias);

    return this.prisma.membresia.create({
      data: {
        usuarioId: dto.usuarioId,
        planId: dto.planId,
        tipoMembresia: dto.tipoMembresia,
        fechaInicio,
        fechaVencimiento,
        estado: dto.estado ?? EstadoMembresia.PENDIENTE_PAGO,
        renovacionAutomatica: dto.renovacionAutomatica ?? false,
      },
      include: { plan: true },
    });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.membresia.findMany({ skip, take, include: { plan: true }, orderBy: { fechaInicio: 'desc' } }),
      this.prisma.membresia.count(),
    ]);
    return { items, total };
  }

  async findOne(id: string) {
    const membership = await this.prisma.membresia.findUnique({ where: { id }, include: { plan: true } });
    if (!membership) throw new NotFoundException('Membership not found');
    return membership;
  }

  async update(id: string, dto: UpdateMembershipDto) {
    await this.findOne(id);
    return this.prisma.membresia.update({
      where: { id },
      data: {
        estado: dto.estado,
        renovacionAutomatica: dto.renovacionAutomatica,
      },
    });
  }

  findActiveForUser(usuarioId: string) {
    return this.prisma.membresia.findFirst({
      where: {
        usuarioId,
        estado: EstadoMembresia.ACTIVA,
        fechaInicio: { lte: new Date() },
        fechaVencimiento: { gte: new Date() },
      },
      include: { plan: true },
      orderBy: { fechaVencimiento: 'desc' },
    });
  }
}
