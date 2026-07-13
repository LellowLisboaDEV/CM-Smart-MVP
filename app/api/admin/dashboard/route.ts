import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { getMonthlySalesOverview, getUpcomingAppointments } from '@/lib/admin';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const overview = await getMonthlySalesOverview();
    const appointments = await getUpcomingAppointments(5);

    return NextResponse.json({
      overview,
      appointments,
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    return NextResponse.json({ error: 'Erro ao carregar dashboard' }, { status: 500 });
  }
}
