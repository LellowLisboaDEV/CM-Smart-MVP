import { NextRequest, NextResponse } from 'next/server';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Rotas que precisam de autenticação de admin
  if (pathname.startsWith('/admin/dashboard') || pathname.startsWith('/admin/vendas')) {
    const adminToken = request.cookies.get('admin_token');
    if (!adminToken) {
      return NextResponse.redirect(new URL('/admin/login', request.url));
    }
  }

  // Rotas que precisam de autenticação de cliente
  if (pathname.startsWith('/cliente/conta')) {
    const clientToken = request.cookies.get('client_token');
    if (!clientToken) {
      return NextResponse.redirect(new URL('/cliente/login', request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/admin/dashboard', '/admin/vendas/:path*', '/cliente/conta'],
};
