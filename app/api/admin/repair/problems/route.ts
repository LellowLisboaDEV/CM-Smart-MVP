import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getRepairProblems, createRepairProblem } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const problems = await getRepairProblems();
    return NextResponse.json(problems);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao carregar problemas' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const { name } = await request.json();
    if (!name) return NextResponse.json({ error: 'Nome do problema é obrigatório' }, { status: 400 });
    const problem = await createRepairProblem(name);
    return NextResponse.json(problem, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar problema' }, { status: 500 });
  }
}
