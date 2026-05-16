import { Injectable, NotFoundException } from '@nestjs/common';
import { EstadoMembresia, EstadoPago } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreatePaymentDto } from './dto/create-payment.dto';
import { UpdatePaymentDto } from './dto/update-payment.dto';

@Injectable()
export class PaymentsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreatePaymentDto) {
    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.pago.create({
        data: {
          ...dto,
          fechaPago: dto.estado === EstadoPago.APROBADO ? new Date() : undefined,
        },
      });

      if (payment.membresiaId && payment.estado === EstadoPago.APROBADO) {
        await tx.membresia.update({
          where: { id: payment.membresiaId },
          data: { estado: EstadoMembresia.ACTIVA },
        });
      }

      return payment;
    });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.pago.findMany({ skip, take, orderBy: { id: 'desc' } }),
      this.prisma.pago.count(),
    ]);
    return { items, total };
  }

  async update(id: string, dto: UpdatePaymentDto) {
    const exists = await this.prisma.pago.findUnique({ where: { id } });
    if (!exists) throw new NotFoundException('Payment not found');

    return this.prisma.$transaction(async (tx) => {
      const payment = await tx.pago.update({
        where: { id },
        data: {
          estado: dto.estado,
          referenciaExterna: dto.referenciaExterna,
          fechaPago: dto.estado === EstadoPago.APROBADO ? new Date() : undefined,
        },
      });

      if (payment.membresiaId && payment.estado === EstadoPago.APROBADO) {
        await tx.membresia.update({
          where: { id: payment.membresiaId },
          data: { estado: EstadoMembresia.ACTIVA },
        });
      }

      return payment;
    });
  }
}
