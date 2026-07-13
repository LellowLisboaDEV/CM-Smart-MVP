import { NextRequest, NextResponse } from 'next/server';
import { getAvailableSlots } from '@/lib/repair';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const date = request.nextUrl.searchParams.get('date');

    if (!date) {
      return NextResponse.json({ error: 'Data é obrigatória' }, { status: 400 });
    }

    const slots = await getAvailableSlots(date);
    return NextResponse.json(slots);
  } catch (error: any) {
    console.error('Failed to load available slots:', error);
    return NextResponse.json({ error: error.message || 'Erro ao carregar horários' }, { status: 500 });
  }
}
