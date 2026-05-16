import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { getPagination, PaginationDto } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { CreateRoutineDto } from './dto/create-routine.dto';
import { UpdateRoutineDto } from './dto/update-routine.dto';
import { WorkoutsService } from './workouts.service';

@ApiTags('routines')
@ApiBearerAuth()
@Controller('routines')
export class WorkoutsController {
  constructor(private readonly workoutsService: WorkoutsService) {}

  @Post()
  create(@Body() dto: CreateRoutineDto, @CurrentUser() user: AuthUser) {
    return this.workoutsService.create(dto, user);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    const { skip, take } = getPagination(query);
    return this.workoutsService.findAll(skip, take);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.workoutsService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRoutineDto, @CurrentUser() user: AuthUser) {
    return this.workoutsService.update(id, dto, user);
  }
}
