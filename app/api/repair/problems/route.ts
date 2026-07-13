import { NextRequest, NextResponse } from 'next/server';
import { getRepairProblems } from '@/lib/repair';

export async function GET(request: NextRequest) {
  try {
    const problems = await getRepairProblems();
    return NextResponse.json(problems);
  } catch (error: any) {
    console.error('Failed to load repair problems:', error);
    return NextResponse.json({ error: error.message || 'Erro ao carregar problemas' }, { status: 500 });
  }
}
