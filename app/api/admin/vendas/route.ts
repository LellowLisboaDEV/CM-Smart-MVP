import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getSalesHistory } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const filters = {
      payment_method: searchParams.get('payment_method') || undefined,
      status: searchParams.get('status') || undefined,
      start_date: searchParams.get('start_date') || undefined,
      end_date: searchParams.get('end_date') || undefined,
    };

    const sales = await getSalesHistory(filters);
    return NextResponse.json(sales);
  } catch (error) {
    console.error('Sales history error:', error);
    return NextResponse.json({ error: 'Erro ao carregar vendas' }, { status: 500 });
  }
}
