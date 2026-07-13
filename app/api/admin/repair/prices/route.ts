import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getRepairPrices, createRepairPriceMapping } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const prices = await getRepairPrices();
    return NextResponse.json(prices);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao carregar preços' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const body = await request.json();
    const price = await createRepairPriceMapping(body);
    return NextResponse.json(price, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar preço' }, { status: 500 });
  }
}
