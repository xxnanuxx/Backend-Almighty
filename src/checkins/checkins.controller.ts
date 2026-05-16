import { BadRequestException, Body, Controller, Get, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { RolUsuario } from '@prisma/client';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Roles } from '../common/decorators/roles.decorator';
import { getPagination, PaginationDto } from '../common/dto/pagination.dto';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { CheckinsService } from './checkins.service';

@ApiTags('checkins')
@ApiBearerAuth()
@Controller('checkins')
export class CheckinsController {
  constructor(private readonly checkinsService: CheckinsService) {}

  @Post()
  checkin(@CurrentUser() user: AuthUser, @Body() dto: CreateCheckinDto) {
    if (user.rol === RolUsuario.ADMIN && !dto.usuarioId) {
      throw new BadRequestException('usuarioId is required for admin check-ins');
    }
    const usuarioId = user.rol === RolUsuario.ADMIN ? dto.usuarioId : user.sub;
    return this.checkinsService.validateAccess(usuarioId!);
  }

  @Get()
  @Roles(RolUsuario.ADMIN)
  findAll(@Query() query: PaginationDto) {
    const { skip, take } = getPagination(query);
    return this.checkinsService.findAll(skip, take);
  }
}
