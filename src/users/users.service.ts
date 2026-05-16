import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Prisma, RolUsuario } from '@prisma/client';
import { hashSecret } from '../common/utils/password.util';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

const userSelect = {
  id: true,
  nombre: true,
  apellido: true,
  email: true,
  telefono: true,
  rol: true,
  estado: true,
  fechaAlta: true,
  fechaActualizacion: true,
} satisfies Prisma.UsuarioSelect;

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(dto: CreateUserDto) {
    const exists = await this.prisma.usuario.findUnique({ where: { email: dto.email } });
    if (exists) throw new ConflictException('Email already registered');

    const passwordHash = await hashSecret(dto.password);
    return this.prisma.usuario.create({
      data: {
        nombre: dto.nombre,
        apellido: dto.apellido,
        email: dto.email.toLowerCase(),
        telefono: dto.telefono,
        passwordHash,
        rol: dto.rol,
        alumno: dto.rol === RolUsuario.STUDENT ? { create: { documento: `PENDING-${randomUUID()}` } } : undefined,
        entrenador: dto.rol === RolUsuario.TRAINER ? { create: {} } : undefined,
        administrador: dto.rol === RolUsuario.ADMIN ? { create: { nivelPermiso: 1 } } : undefined,
      },
      select: userSelect,
    });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.usuario.findMany({ skip, take, orderBy: { fechaAlta: 'desc' }, select: userSelect }),
      this.prisma.usuario.count(),
    ]);
    return { items, total };
  }

  async findById(id: string) {
    const user = await this.prisma.usuario.findUnique({ where: { id }, select: userSelect });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  findAuthByEmail(email: string) {
    return this.prisma.usuario.findUnique({ where: { email: email.toLowerCase() } });
  }

  findAuthById(id: string) {
    return this.prisma.usuario.findUnique({ where: { id } });
  }

  async update(id: string, dto: UpdateUserDto) {
    await this.findById(id);
    const { password, ...data } = dto;
    return this.prisma.usuario.update({
      where: { id },
      data: {
        ...data,
        email: data.email?.toLowerCase(),
        passwordHash: password ? await hashSecret(password) : undefined,
      },
      select: userSelect,
    });
  }

  updateRefreshTokenHash(id: string, refreshTokenHash: string | null) {
    return this.prisma.usuario.update({ where: { id }, data: { refreshTokenHash } });
  }
}
