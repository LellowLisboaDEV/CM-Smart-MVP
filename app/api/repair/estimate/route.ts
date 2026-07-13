import { NextRequest, NextResponse } from 'next/server';
import { getPriceEstimate } from '@/lib/repair';

export async function POST(request: NextRequest) {
  try {
    const { model, problemaIds } = await request.json();

    if (!model || !Array.isArray(problemaIds) || problemaIds.length === 0) {
      return NextResponse.json({ error: 'Modelo e problemas são obrigatórios' }, { status: 400 });
    }

    const estimate = await getPriceEstimate(model, problemaIds);
    return NextResponse.json(estimate);
  } catch (error: any) {
    console.error('Failed to estimate repair price:', error);
    return NextResponse.json({ error: error.message || 'Erro ao calcular orçamento' }, { status: 500 });
  }
}
