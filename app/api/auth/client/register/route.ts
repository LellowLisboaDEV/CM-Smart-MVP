import { NextRequest, NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabaseClient';
import { hashPassword, verifyPassword, generateToken } from '@/lib/auth';

// POST /api/auth/client/register
export async function POST(request: NextRequest) {
  try {
    const { email, phone, password, name } = await request.json();

    // Validar entrada
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: 'Email, nome e senha são obrigatórios' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Senha deve ter no mínimo 6 caracteres' },
        { status: 400 }
      );
    }

    // Verificar se cliente já existe
    const supabase = getSupabaseClient();
    const { data: existingClient } = await supabase
      .from('clientes')
      .select('id')
      .eq('email', email)
      .single();

    if (existingClient) {
      return NextResponse.json(
        { error: 'Email já cadastrado' },
        { status: 409 }
      );
    }

    // Hash da senha
    const passwordHash = await hashPassword(password);

    // Inserir novo cliente
    const { data: newClient, error } = await supabase
      .from('clientes')
      .insert([
        {
          email,
          phone,
          password_hash: passwordHash,
          name,
          created_at: new Date().toISOString(),
        },
      ])
      .select()
      .single();

    if (error || !newClient) {
      return NextResponse.json(
        { error: 'Erro ao criar cliente' },
        { status: 500 }
      );
    }

    // Gerar token
    const token = generateToken({
      type: 'client',
      id: newClient.id,
      email: newClient.email,
    });

    const response = NextResponse.json(
      { message: 'Cliente criado com sucesso', client: { id: newClient.id, email: newClient.email, name: newClient.name } },
      { status: 201 }
    );

    response.cookies.set('client_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 dias
    });

    return response;
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: 'Erro ao processar cadastro' },
      { status: 500 }
    );
  }
}
