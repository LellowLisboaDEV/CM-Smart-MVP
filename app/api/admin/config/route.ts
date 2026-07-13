import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getStoreConfig, updateStoreConfig } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const config = await getStoreConfig();
    return NextResponse.json(config);
  } catch (error) {
    console.error('Config error:', error);
    return NextResponse.json({ error: 'Erro ao carregar configurações' }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const { whatsapp_number, store_address } = await request.json();

    if (!whatsapp_number || !store_address) {
      return NextResponse.json(
        { error: 'WhatsApp e endereço são obrigatórios' },
        { status: 400 }
      );
    }

    const config = await updateStoreConfig(whatsapp_number, store_address);
    return NextResponse.json(config);
  } catch (error: any) {
    console.error('Config update error:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao atualizar configurações' },
      { status: 500 }
    );
  }
}
