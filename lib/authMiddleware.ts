import { NextRequest, NextResponse } from 'next/server';
import { verifyToken, ClientTokenPayload, AdminTokenPayload } from './auth';

// ===== CLIENT MIDDLEWARE =====
export async function withClientAuth(request: NextRequest): Promise<{
  isValid: boolean;
  payload?: ClientTokenPayload;
  response?: NextResponse;
}> {
  const token = request.cookies.get('client_token')?.value;

  if (!token) {
    return {
      isValid: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const payload = verifyToken(token);

  if (!payload || payload.type !== 'client') {
    return {
      isValid: false,
      response: NextResponse.json({ error: 'Invalid token' }, { status: 401 }),
    };
  }

  return {
    isValid: true,
    payload,
  };
}

// ===== ADMIN MIDDLEWARE =====
export async function withAdminAuth(request: NextRequest): Promise<{
  isValid: boolean;
  payload?: AdminTokenPayload;
  response?: NextResponse;
}> {
  const token = request.cookies.get('admin_token')?.value;

  if (!token) {
    return {
      isValid: false,
      response: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }),
    };
  }

  const payload = verifyToken(token);

  if (!payload || payload.type !== 'admin' || !payload.totp_verified) {
    return {
      isValid: false,
      response: NextResponse.json({ error: 'Invalid token or 2FA not verified' }, { status: 401 }),
    };
  }

  return {
    isValid: true,
    payload,
  };
}
