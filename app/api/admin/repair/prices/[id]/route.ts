import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { updateRepairPriceMapping } from '@/lib/admin';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const body = await request.json();
    const price = await updateRepairPriceMapping(parseInt(params.id), body);
    return NextResponse.json(price);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao atualizar preço' }, { status: 500 });
  }
}
