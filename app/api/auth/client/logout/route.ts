import { NextRequest, NextResponse } from 'next/server';

// POST /api/auth/client/logout
export async function POST(request: NextRequest) {
  const response = NextResponse.json(
    { message: 'Logout realizado' },
    { status: 200 }
  );

  response.cookies.delete('client_token');

  return response;
}
