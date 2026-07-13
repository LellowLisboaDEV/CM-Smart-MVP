import { getSupabaseClient } from './supabaseClient';

export interface RepairProblem {
  id: number;
  name: string;
  active: boolean;
}

export interface RepairPriceMapping {
  id: number;
  aparelho_modelo: string;
  problema_id: number;
  problema_name: string;
  preco_min: number;
  preco_max: number;
  active: boolean;
}

export interface AvailableSlot {
  start: string;
  end: string;
}

export interface RepairEstimate {
  preco_min: number;
  preco_max: number;
  problemas: string[];
}

export async function getRepairProblems(): Promise<RepairProblem[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('problemas_conserto')
    .select('id,name,active')
    .eq('active', true)
    .order('name', { ascending: true });

  if (error) {
    throw error;
  }

  return data ?? [];
}

export async function getRepairModels(): Promise<string[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('precos_conserto')
    .select('aparelho_modelo')
    .eq('active', true)
    .order('aparelho_modelo', { ascending: true });

  if (error) {
    throw error;
  }

  const models = (data ?? []).map((row: any) => row.aparelho_modelo);
  return [...new Set(models.filter(Boolean))];
}

export async function getPriceEstimate(model: string, problemaIds: number[]): Promise<RepairEstimate> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('precos_conserto')
    .select('preco_min,preco_max,problema_id,problemas_conserto(name)')
    .eq('aparelho_modelo', model)
    .eq('active', true)
    .in('problema_id', problemaIds);

  if (error) {
    throw error;
  }

  if (!data || data.length === 0) {
    throw new Error('Não há preços cadastrados para esse modelo e problema');
  }

  const preco_min = Math.min(...data.map((item: any) => item.preco_min));
  const preco_max = Math.max(...data.map((item: any) => item.preco_max));
  const problemas = data.map((item: any) => item.problemas_conserto?.name || '');

  return {
    preco_min,
    preco_max,
    problemas,
  };
}

export async function getAvailableSlots(date: string): Promise<AvailableSlot[]> {
  const supabase = getSupabaseClient();
  const dayOfWeek = new Date(date).getDay();
  const { data: rules, error: ruleError } = await supabase
    .from('horarios_disponiveis')
    .select('id,day_of_week,start_time,end_time,slot_duration_minutes,active')
    .eq('day_of_week', dayOfWeek)
    .eq('active', true);

  if (ruleError) {
    throw ruleError;
  }

  const slots: AvailableSlot[] = [];
  for (const rule of rules ?? []) {
    const [startHour, startMinute] = rule.start_time.split(':').map(Number);
    const [endHour, endMinute] = rule.end_time.split(':').map(Number);
    const start = new Date(`${date}T${rule.start_time}:00`);
    const end = new Date(`${date}T${rule.end_time}:00`);
    let current = new Date(start);

    while (current < end) {
      const slotEnd = new Date(current);
      slotEnd.setMinutes(slotEnd.getMinutes() + rule.slot_duration_minutes);
      if (slotEnd <= end) {
        slots.push({
          start: current.toISOString(),
          end: slotEnd.toISOString(),
        });
      }
      current.setMinutes(current.getMinutes() + rule.slot_duration_minutes);
    }
  }

  const { data: booked, error: bookedError } = await supabase
    .from('agendamentos_conserto')
    .select('data_horario')
    .eq('status', 'pendente')
    .eq('date(data_horario)', date);

  if (bookedError) {
    throw bookedError;
  }

  const bookedSet = new Set((booked ?? []).map((item: any) => item.data_horario));
  return slots.filter((slot) => !bookedSet.has(slot.start));
}

export async function bookRepairAppointment(
  clienteId: number | null,
  model: string,
  problemaIds: number[],
  phone: string,
  email: string,
  estimatedMin: number,
  estimatedMax: number,
  dateTime: string,
  description: string
): Promise<any> {
  const supabase = getSupabaseClient();
  const payload: Record<string, any> = {
    aparelho_modelo: model,
    problema_ids: problemaIds,
    cliente_telefone: phone,
    cliente_email: email,
    orcamento_min: estimatedMin,
    orcamento_max: estimatedMax,
    data_horario: dateTime,
    status: 'pendente',
    criado_em: new Date().toISOString(),
    descricao: description,
  };

  if (clienteId !== null) {
    payload.cliente_id = clienteId;
  }

  const { data, error } = await supabase
    .from('agendamentos_conserto')
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function getClientRepairAppointments(clienteId: number): Promise<any[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('agendamentos_conserto')
    .select('*')
    .eq('cliente_id', clienteId)
    .order('data_horario', { ascending: false });

  if (error) {
    throw error;
  }

  return data ?? [];
}
