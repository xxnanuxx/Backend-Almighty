import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { getPagination, PaginationDto } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { AssignTrainerDto } from './dto/assign-trainer.dto';
import { UpdateStudentDto } from './dto/update-student.dto';
import { StudentsService } from './students.service';

@ApiTags('students')
@ApiBearerAuth()
@Controller('students')
export class StudentsController {
  constructor(private readonly studentsService: StudentsService) {}

  @Get()
  @Roles(RolUsuario.ADMIN, RolUsuario.TRAINER)
  findAll(@Query() query: PaginationDto) {
    const { skip, take } = getPagination(query);
    return this.studentsService.findAll(skip, take);
  }

  @Get('me')
  @Roles(RolUsuario.STUDENT)
  me(@CurrentUser() user: AuthUser) {
    return this.studentsService.findOne(user.sub);
  }

  @Get(':id')
  @Roles(RolUsuario.ADMIN, RolUsuario.TRAINER)
  findOne(@Param('id') id: string) {
    return this.studentsService.findOne(id);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMIN, RolUsuario.STUDENT)
  update(@Param('id') id: string, @Body() dto: UpdateStudentDto, @CurrentUser() user: AuthUser) {
    return this.studentsService.update(id, dto, user);
  }

  @Post(':id/trainer')
  @Roles(RolUsuario.ADMIN)
  assignTrainer(@Param('id') id: string, @Body() dto: AssignTrainerDto) {
    return this.studentsService.assignTrainer(id, dto.entrenadorId);
  }

  @Post(':id/trainer/end')
  @Roles(RolUsuario.ADMIN)
  unassignTrainer(@Param('id') id: string) {
    return this.studentsService.unassignTrainer(id);
  }
}
