import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import {
  EstadoOperativoEntrenador,
  EstadoUsuario,
  EstadoValidacionEntrenador,
  ModoEntrenamiento,
  Prisma,
  RolUsuario,
} from '@prisma/client';
import { ConfigService } from '../config/config.service';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { hashSecret, verifySecret } from '../common/utils/password.util';
import { RegisterStudentDto, RegisterTrainerDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async registerStudent(dto: RegisterStudentDto) {
    const email = dto.email.toLowerCase();
    const passwordHash = await hashSecret(dto.password);

    const user = await this.createRegistration(async (tx) => {
      const [emailExists, documentExists] = await Promise.all([
        tx.usuario.findUnique({ where: { email } }),
        tx.alumno.findUnique({ where: { documento: dto.documento } }),
      ]);
      if (emailExists) throw new ConflictException('Email already registered');
      if (documentExists) throw new ConflictException('Documento already registered');

      const user = await tx.usuario.create({
        data: {
          nombre: dto.nombre,
          apellido: dto.apellido,
          email,
          telefono: dto.telefono,
          passwordHash,
          rol: RolUsuario.STUDENT,
        },
      });

      await tx.alumno.create({
        data: {
          usuarioId: user.id,
          documento: dto.documento,
          fechaNacimiento: dto.fechaNacimiento ? new Date(dto.fechaNacimiento) : undefined,
          objetivo: dto.objetivo,
          nivelEntrenamiento: dto.nivelEntrenamiento,
          modoEntrenamiento: ModoEntrenamiento.AUTOGESTIONADO,
        },
      });

      return user;
    });

    return this.issueTokens({ sub: user.id, email: user.email, rol: user.rol });
  }

  async registerTrainer(dto: RegisterTrainerDto) {
    const email = dto.email.toLowerCase();
    const passwordHash = await hashSecret(dto.password);

    const user = await this.createRegistration(async (tx) => {
      const emailExists = await tx.usuario.findUnique({ where: { email } });
      if (emailExists) throw new ConflictException('Email already registered');

      const user = await tx.usuario.create({
        data: {
          nombre: dto.nombre,
          apellido: dto.apellido,
          email,
          telefono: dto.telefono,
          passwordHash,
          rol: RolUsuario.TRAINER,
        },
      });

      await tx.entrenador.create({
        data: {
          usuarioId: user.id,
          especialidad: dto.especialidad,
          descripcion: dto.descripcion,
          certificadoUrl: dto.certificadoUrl,
          estadoValidacion: EstadoValidacionEntrenador.PENDIENTE,
          estadoOperativo: EstadoOperativoEntrenador.INACTIVO,
        },
      });

      return user;
    });

    return this.issueTokens({ sub: user.id, email: user.email, rol: user.rol });
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findAuthByEmail(dto.email);
    if (!user || !(await verifySecret(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Invalid credentials');
    }
    if (user.estado !== EstadoUsuario.ACTIVO) {
      throw new UnauthorizedException('User is not active');
    }
    return this.issueTokens({ sub: user.id, email: user.email, rol: user.rol });
  }

  async refresh(refreshToken: string) {
    let payload: AuthUser;
    try {
      payload = await this.jwtService.verifyAsync<AuthUser>(refreshToken, {
        secret: this.config.jwtRefreshSecret,
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const user = await this.usersService.findAuthById(payload.sub);
    if (!user?.refreshTokenHash || !(await verifySecret(refreshToken, user.refreshTokenHash))) {
      throw new UnauthorizedException('Refresh token revoked');
    }

    return this.issueTokens({ sub: user.id, email: user.email, rol: user.rol });
  }

  async logout(userId: string) {
    await this.usersService.updateRefreshTokenHash(userId, null);
    return { success: true };
  }

  private async createRegistration<T>(registration: (tx: Prisma.TransactionClient) => Promise<T>) {
    try {
      return await this.prisma.$transaction(registration);
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002') {
        const fields = Array.isArray(error.meta?.target) ? error.meta.target : [];
        if (fields.includes('email')) throw new ConflictException('Email already registered');
        if (fields.includes('documento')) throw new ConflictException('Documento already registered');
        throw new ConflictException('Unique constraint violation');
      }
      throw error;
    }
  }

  private async issueTokens(payload: AuthUser) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(payload, {
        secret: this.config.jwtAccessSecret,
        expiresIn: this.config.jwtAccessExpiresIn,
      }),
      this.jwtService.signAsync(payload, {
        secret: this.config.jwtRefreshSecret,
        expiresIn: this.config.jwtRefreshExpiresIn,
      }),
    ]);

    await this.usersService.updateRefreshTokenHash(payload.sub, await hashSecret(refreshToken));
    return { accessToken, refreshToken, tokenType: 'Bearer' };
  }
}
