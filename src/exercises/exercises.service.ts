import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';

@Injectable()
export class ExercisesService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateExerciseDto) {
    return this.prisma.ejercicio.create({ data: dto });
  }

  async findAll(skip: number, take: number) {
    const [items, total] = await this.prisma.$transaction([
      this.prisma.ejercicio.findMany({ skip, take, orderBy: { nombre: 'asc' } }),
      this.prisma.ejercicio.count(),
    ]);
    return { items, total };
  }

  async findOne(id: string) {
    const exercise = await this.prisma.ejercicio.findUnique({ where: { id } });
    if (!exercise) throw new NotFoundException('Exercise not found');
    return exercise;
  }

  async update(id: string, dto: UpdateExerciseDto) {
    await this.findOne(id);
    return this.prisma.ejercicio.update({ where: { id }, data: dto });
  }
}
