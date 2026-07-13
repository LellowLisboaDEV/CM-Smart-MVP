import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getScheduleRules, createScheduleRule } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const rules = await getScheduleRules();
    return NextResponse.json(rules);
  } catch (error) {
    return NextResponse.json({ error: 'Erro ao carregar regras de horário' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);
  if (!auth.isValid) return auth.response;

  try {
    const body = await request.json();
    const rule = await createScheduleRule(body);
    return NextResponse.json(rule, { status: 201 });
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Erro ao criar horário' }, { status: 500 });
  }
}
