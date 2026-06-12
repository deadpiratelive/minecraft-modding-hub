import { scryptSync, randomBytes, timingSafeEqual, createCipheriv, createDecipheriv } from 'node:crypto';
import { cookies } from 'next/headers';

const SECRET = process.env.SESSION_SECRET || 'minecraft-modding-hub-super-secret-fallback-key-12345';
// Derive a 32-byte key from the secret
const KEY = scryptSync(SECRET, 'salt-session-v1', 32);

/**
 * Hash a password using secure pbkdf2/scrypt.
 */
export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

/**
 * Verify a password against a stored salt:hash string.
 */
export function verifyPassword(password: string, storedHash: string): boolean {
  const [salt, hash] = storedHash.split(':');
  if (!salt || !hash) return false;
  const verifyHash = scryptSync(password, salt, 64).toString('hex');
  return timingSafeEqual(Buffer.from(hash, 'hex'), Buffer.from(verifyHash, 'hex'));
}

/**
 * Encrypt session data into a string token.
 */
export function encryptSession(data: any): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', KEY, iv);
  let encrypted = cipher.update(JSON.stringify(data), 'utf8', 'hex');
  encrypted += cipher.final('hex');
  const tag = cipher.getAuthTag().toString('hex');
  return `${iv.toString('hex')}:${encrypted}:${tag}`;
}

/**
 * Decrypt session token back into raw data.
 */
export function decryptSession(token: string): any {
  try {
    const [ivHex, encrypted, tagHex] = token.split(':');
    if (!ivHex || !encrypted || !tagHex) return null;
    const iv = Buffer.from(ivHex, 'hex');
    const tag = Buffer.from(tagHex, 'hex');
    const decipher = createDecipheriv('aes-256-gcm', KEY, iv);
    decipher.setAuthTag(tag);
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    return JSON.parse(decrypted);
  } catch (err) {
    console.error('Session decryption failed:', err);
    return null;
  }
}

/**
 * Retrieve session from cookie storage.
 */
export async function getSession(): Promise<{ username: string; userUuid: string } | null> {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get('session');
    if (!sessionCookie || !sessionCookie.value) return null;
    return decryptSession(sessionCookie.value);
  } catch (err) {
    // Return null if cookies() is called in a place where it's unavailable (like static pre-render)
    return null;
  }
}

/**
 * Write a session cookie to client.
 */
export async function setSessionCookie(data: { username: string; userUuid: string }) {
  const encrypted = encryptSession(data);
  const cookieStore = await cookies();
  cookieStore.set('session', encrypted, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
}

/**
 * Remove session cookie.
 */
export async function clearSessionCookie() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}
