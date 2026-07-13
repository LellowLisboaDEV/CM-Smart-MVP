import bcrypt from 'bcryptjs';
import jwt, { SignOptions, VerifyOptions } from 'jsonwebtoken';
import speakeasy from 'speakeasy';
import QRCode from 'qrcode';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_EXPIRE = '7d';

// ===== PASSWORD HASHING =====
export async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

// ===== TOKENS =====
export function generateToken(payload: any, expiresIn: string = JWT_EXPIRE): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn } as any);
}

export function verifyToken(token: string): any {
  try {
    return jwt.verify(token, JWT_SECRET) as any;
  } catch (error) {
    return null;
  }
}

// ===== 2FA TOTP =====
export function generateTOTPSecret(email: string): {
  secret: string;
  qrCode: string;
} {
  const secret = speakeasy.generateSecret({
    name: `CM Smart (${email})`,
    issuer: 'CM Smart',
    length: 32,
  });

  return {
    secret: secret.base32,
    qrCode: secret.otpauth_url || '',
  };
}

export async function generateQRCodeDataUrl(otpauthUrl: string): Promise<string> {
  return QRCode.toDataURL(otpauthUrl);
}

export function verifyTOTPToken(secret: string, token: string): boolean {
  return speakeasy.totp.verify({
    secret,
    encoding: 'base32',
    token,
    window: 1,
  });
}

// ===== TOKEN TYPES =====
export interface ClientTokenPayload {
  type: 'client';
  id: number;
  email: string;
}

export interface AdminTokenPayload {
  type: 'admin';
  id: number;
  email: string;
  totp_verified: boolean;
}
