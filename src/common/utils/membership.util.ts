import { EstadoMembresia, Membresia } from '@prisma/client';

export function isMembershipActive(membership: Pick<Membresia, 'estado' | 'fechaVencimiento'>): boolean {
  return membership.estado === EstadoMembresia.ACTIVA && membership.fechaVencimiento >= new Date();
}
