import { NextRequest, NextResponse } from 'next/server';
import { getRepairModels } from '@/lib/repair';

export async function GET(request: NextRequest) {
  try {
    const models = await getRepairModels();
    return NextResponse.json(models);
  } catch (error: any) {
    console.error('Failed to load repair models:', error);
    return NextResponse.json({ error: error.message || 'Erro ao carregar modelos' }, { status: 500 });
  }
}
