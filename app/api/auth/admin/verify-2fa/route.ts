import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { verifyToken, verifyTOTPToken, generateToken } from '@/lib/auth';

// POST /api/auth/admin/verify-2fa
export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json(
        { error: 'Código 2FA é obrigatório' },
        { status: 400 }
      );
    }

    // Verificar token temporário
    const tempToken = request.cookies.get('admin_temp_token')?.value;

    if (!tempToken) {
      return NextResponse.json(
        { error: 'Sessão expirada' },
        { status: 401 }
      );
    }

    const payload = verifyToken(tempToken);

    if (!payload || payload.type !== 'admin') {
      return NextResponse.json(
        { error: 'Token inválido' },
        { status: 401 }
      );
    }

    // Buscar admin
    const supabase = getSupabaseClient();
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('id', payload.id)
      .single();

    if (error || !admin) {
      return NextResponse.json(
        { error: 'Admin não encontrado' },
        { status: 404 }
      );
    }

    // Se está setup 2FA (primeira vez), usar secret do cookie
    if (payload.setting_up_2fa) {
      const setupSecret = request.cookies.get('admin_setup_secret')?.value;

      if (!setupSecret) {
        return NextResponse.json(
          { error: 'Secret não encontrado' },
          { status: 400 }
        );
      }

      // Verificar código TOTP
      const validCode = verifyTOTPToken(setupSecret, code);

      if (!validCode) {
        return NextResponse.json(
          { error: 'Código 2FA inválido' },
          { status: 401 }
        );
      }

      // Salvar secret no banco
      const { error: updateError } = await supabase
        .from('admins')
        .update({ totp_secret: setupSecret })
        .eq('id', admin.id);

      if (updateError) {
        return NextResponse.json(
          { error: 'Erro ao salvar 2FA' },
          { status: 500 }
        );
      }
    } else {
      // Usar secret do banco
      if (!admin.totp_secret) {
        return NextResponse.json(
          { error: 'Secret não configurado' },
          { status: 400 }
        );
      }

      // Verificar código TOTP
      const validCode = verifyTOTPToken(admin.totp_secret, code);

      if (!validCode) {
        return NextResponse.json(
          { error: 'Código 2FA inválido' },
          { status: 401 }
        );
      }
    }

    // Gerar token permanente (com 2FA verificado)
    const finalToken = generateToken({
      type: 'admin',
      id: admin.id,
      email: admin.email,
      totp_verified: true,
    });

    const response = NextResponse.json(
      { message: 'Login realizado com sucesso', admin: { id: admin.id, email: admin.email } },
      { status: 200 }
    );

    response.cookies.set('admin_token', finalToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60, // 24 horas
    });

    // Limpar cookies temporários
    response.cookies.delete('admin_temp_token');
    response.cookies.delete('admin_setup_secret');

    return response;
  } catch (error) {
    console.error('2FA verification error:', error);
    return NextResponse.json(
      { error: 'Erro ao verificar 2FA' },
      { status: 500 }
    );
  }
}
