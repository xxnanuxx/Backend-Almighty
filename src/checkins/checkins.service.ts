import { Injectable } from '@nestjs/common';
import { ResultadoCheckin, TipoAcceso, TipoMembresia } from '@prisma/client';
import { MembershipsService } from '../memberships/memberships.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CheckinsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly membershipsService: MembershipsService,
  ) {}

  async validateAccess(usuarioId: string) {
    const membership = await this.membershipsService.findActiveForUser(usuarioId);

    if (!membership) {
      return this.logDenied(usuarioId, 'No active membership or daily pass');
    }

    const tipoAcceso = membership.tipoMembresia === TipoMembresia.PASE_DIARIO ? TipoAcceso.PASE_DIARIO : TipoAcceso.MEMBRESIA;
    return this.prisma.checkin.create({
      data: {
        usuarioId,
        membresiaId: membership.id,
        tipoAcceso,
        resultado: ResultadoCheckin.PERMITIDO,
      },
    });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.checkin.findMany({ skip, take, orderBy: { fechaHora: 'desc' } }),
      this.prisma.checkin.count(),
    ]);
    return { items, total };
  }

  private logDenied(usuarioId: string, motivoRechazo: string) {
    return this.prisma.checkin.create({
      data: {
        usuarioId,
        tipoAcceso: TipoAcceso.MEMBRESIA,
        resultado: ResultadoCheckin.DENEGADO,
        motivoRechazo,
      },
    });
  }
}
