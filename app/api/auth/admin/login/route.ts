import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { verifyPassword, generateToken, generateTOTPSecret, generateQRCodeDataUrl } from '@/lib/auth';

// POST /api/auth/admin/login
export async function POST(request: NextRequest) {
  try {
    const { email, password } = await request.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: 'Email e senha são obrigatórios' },
        { status: 400 }
      );
    }

    // Buscar admin
    const supabase = getSupabaseClient();
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('email', email)
      .single();

    if (error || !admin) {
      return NextResponse.json(
        { error: 'Email ou senha incorretos' },
        { status: 401 }
      );
    }

    // Verificar senha
    const passwordValid = await verifyPassword(password, admin.password_hash);

    if (!passwordValid) {
      return NextResponse.json(
        { error: 'Email ou senha incorretos' },
        { status: 401 }
      );
    }

    // Se 2FA não está configurado, gerar secret e QR code
    if (!admin.totp_secret) {
      const { secret, qrCode } = generateTOTPSecret(email);
      const qrCodeDataUrl = await generateQRCodeDataUrl(qrCode);

      // Gerar token temporário (sem 2FA verificado) para setup
      const tempToken = generateToken(
        {
          type: 'admin',
          id: admin.id,
          email: admin.email,
          totp_verified: false,
          setting_up_2fa: true,
        },
        '15m'
      );

      const response = NextResponse.json(
        {
          message: 'Configurar 2FA',
          qrCode: qrCodeDataUrl,
          secret,
          requiresSetup: true,
        },
        { status: 200 }
      );

      response.cookies.set('admin_temp_token', tempToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60, // 15 minutos
      });

      response.cookies.set('admin_setup_secret', secret, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        maxAge: 15 * 60, // 15 minutos
      });

      return response;
    }

    // Se 2FA já está configurado, requerer verificação
    const tempToken = generateToken(
      {
        type: 'admin',
        id: admin.id,
        email: admin.email,
        totp_verified: false,
      },
      '10m'
    );

    const response = NextResponse.json(
      { message: 'Verificar 2FA', requiresSetup: false },
      { status: 200 }
    );

    response.cookies.set('admin_temp_token', tempToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 10 * 60, // 10 minutos
    });

    return response;
  } catch (error) {
    console.error('Admin login error:', error);
    return NextResponse.json(
      { error: 'Erro ao processar login' },
      { status: 500 }
    );
  }
}
