import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { EstadoUsuario } from '@prisma/client';
import { ConfigService } from '../config/config.service';
import { AuthUser } from '../common/interfaces/auth-user.interface';
import { hashSecret, verifySecret } from '../common/utils/password.util';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { UsersService } from '../users/users.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const user = await this.usersService.create(dto);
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
