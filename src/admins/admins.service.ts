import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.administrador.findMany({ include: { usuario: true } });
  }

  async findOne(usuarioId: string) {
    const admin = await this.prisma.administrador.findUnique({ where: { usuarioId }, include: { usuario: true } });
    if (!admin) throw new NotFoundException('Admin not found');
    return admin;
  }
}
