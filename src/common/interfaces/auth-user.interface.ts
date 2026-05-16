import { RolUsuario } from '@prisma/client';

export interface AuthUser {
  sub: string;
  email: string;
  rol: RolUsuario;
}
