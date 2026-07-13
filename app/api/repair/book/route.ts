import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';
import { bookRepairAppointment } from '@/lib/repair';

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('client_token')?.value;
    const payload = token ? verifyToken(token) : null;
    const clienteId = payload?.type === 'client' ? payload.id : null;

    const {
      model,
      problemaIds,
      phone,
      email,
      description,
      dateTime,
      estimatedMin,
      estimatedMax,
    } = await request.json();

    if (!model || !Array.isArray(problemaIds) || problemaIds.length === 0 || !phone || !email || !dateTime) {
      return NextResponse.json({ error: 'Todos os campos obrigatórios devem ser preenchidos' }, { status: 400 });
    }

    const appointment = await bookRepairAppointment(
      clienteId,
      model,
      problemaIds,
      phone,
      email,
      estimatedMin,
      estimatedMax,
      dateTime,
      description || ''
    );

    return NextResponse.json(appointment, { status: 201 });
  } catch (error: any) {
    console.error('Failed to book repair appointment:', error);
    return NextResponse.json({ error: error.message || 'Erro ao agendar conserto' }, { status: 500 });
  }
}
