import { Body, Controller, Get, Param, Patch, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { getPagination, PaginationDto } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { UpdateTrainerDto } from './dto/update-trainer.dto';
import { TrainersService } from './trainers.service';

@ApiTags('trainers')
@ApiBearerAuth()
@Controller('trainers')
export class TrainersController {
  constructor(private readonly trainersService: TrainersService) {}

  @Get()
  findAll(@Query() query: PaginationDto) {
    const { skip, take } = getPagination(query);
    return this.trainersService.findAll(skip, take);
  }

  @Get('me')
  @Roles(RolUsuario.TRAINER)
  me(@CurrentUser() user: AuthUser) {
    return this.trainersService.findOne(user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.trainersService.findOne(id);
  }

  @Patch(':id')
  @Roles(RolUsuario.ADMIN, RolUsuario.TRAINER)
  update(@Param('id') id: string, @Body() dto: UpdateTrainerDto, @CurrentUser() user: AuthUser) {
    return this.trainersService.update(id, dto, user);
  }
}
