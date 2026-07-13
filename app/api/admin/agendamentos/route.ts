import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getRepairAppointments } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status') || undefined;
    
    const appointments = await getRepairAppointments({ status });
    return NextResponse.json(appointments);
  } catch (error) {
    console.error('Appointments error:', error);
    return NextResponse.json({ error: 'Erro ao carregar agendamentos' }, { status: 500 });
  }
}
