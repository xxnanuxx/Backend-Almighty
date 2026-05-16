import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'crypto';
import { promisify } from 'util';

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

export async function hashSecret(secret: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derived = (await scrypt(secret, salt, KEY_LENGTH)) as Buffer;
  return `${salt}:${derived.toString('hex')}`;
}

export async function verifySecret(secret: string, hash: string): Promise<boolean> {
  const [salt, stored] = hash.split(':');
  if (!salt || !stored) return false;

  const derived = (await scrypt(secret, salt, KEY_LENGTH)) as Buffer;
  const storedBuffer = Buffer.from(stored, 'hex');
  return storedBuffer.length === derived.length && timingSafeEqual(storedBuffer, derived);
}
