import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { updateRepairProblem } from '@/lib/admin';

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const { active } = await request.json();
    const problem = await updateRepairProblem(parseInt(params.id), active);
    return NextResponse.json(problem);
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao atualizar problema' }, { status: 500 });
  }
}
