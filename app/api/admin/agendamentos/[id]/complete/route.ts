import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { completeRepairAppointment } from '@/lib/admin';

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const appointmentId = parseInt(params.id);
    const appointment = await completeRepairAppointment(appointmentId);
    return NextResponse.json(appointment);
  } catch (error: any) {
    console.error('Complete appointment error:', error);
    return NextResponse.json(
      { error: error.message || 'Erro ao concluir agendamento' },
      { status: 500 }
    );
  }
}
