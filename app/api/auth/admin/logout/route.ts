import { NextRequest, NextResponse } from 'next/server';

// POST /api/auth/admin/logout
export async function POST(request: NextRequest) {
  const response = NextResponse.json(
    { message: 'Logout realizado' },
    { status: 200 }
  );

  response.cookies.delete('admin_token');
  response.cookies.delete('admin_temp_token');
  response.cookies.delete('admin_setup_secret');

  return response;
}
