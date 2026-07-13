import { getSupabaseClient } from '@/lib/supabaseClient';
import { VALID_PRODUCT_CATEGORY_SLUGS } from '@/lib/categories';

// Tipos para configurações
export interface StoreConfig {
  id: number;
  whatsapp_number: string;
  store_address: string;
  updated_at: string;
}

// Obter configurações da loja
export async function getStoreConfig(): Promise<StoreConfig | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('store_config')
    .select('*')
    .limit(1)
    .maybeSingle();

  if (error) {
    console.error('Error fetching store config:', error);
    return null;
  }

  return data;
}

// Atualizar configurações da loja
export async function updateStoreConfig(
  whatsapp_number: string,
  store_address: string
): Promise<StoreConfig | null> {
  const supabase = getSupabaseClient();
  
  const { data: existing } = await supabase
    .from('store_config')
    .select('id')
    .limit(1)
    .maybeSingle();

  if (existing) {
    const { data, error } = await supabase
      .from('store_config')
      .update({ whatsapp_number, store_address, updated_at: new Date().toISOString() })
      .eq('id', existing.id)
      .select()
      .single();

    if (error) throw error;
    return data;
  } else {
    const { data, error } = await supabase
      .from('store_config')
      .insert([{ whatsapp_number, store_address, updated_at: new Date().toISOString() }])
      .select()
      .single();

    if (error) throw error;
    return data;
  }
}

// Obter resumo de vendas do mês
export async function getMonthlySalesOverview(): Promise<{
  total_sales: number;
  total_revenue: number;
  pending_sales: number;
}> {
  const supabase = getSupabaseClient();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const { data: sales, error } = await supabase
    .from('vendas')
    .select('valor_total, status')
    .gte('criado_em', startOfMonth);

  if (error) {
    console.error('Error fetching sales overview:', error);
    return { total_sales: 0, total_revenue: 0, pending_sales: 0 };
  }

  const total_sales = sales?.length ?? 0;
  const total_revenue = sales?.reduce((sum, sale) => sum + (sale.valor_total || 0), 0) ?? 0;
  const pending_sales = sales?.filter((s) => s.status === 'pendente').length ?? 0;

  return { total_sales, total_revenue, pending_sales };
}

// Obter próximos agendamentos de conserto
export async function getUpcomingAppointments(limit = 5): Promise<any[]> {
  const supabase = getSupabaseClient();
  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from('agendamentos_conserto')
    .select('*')
    .eq('status', 'pendente')
    .gte('data_horario', now)
    .order('data_horario', { ascending: true })
    .limit(limit);

  if (error) {
    console.error('Error fetching appointments:', error);
    return [];
  }

  return (data ?? []).map((product) => ({
    ...product,
    price: Number(product.price),
    promotion_price:
      product.promotion_price !== undefined && product.promotion_price !== null
        ? Number(product.promotion_price)
        : null,
  }));
}

// Listar todos os produtos (incluindo inativos) para admin
export async function getAllProductsForAdmin(): Promise<any[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .select(
      'id,slug,name,category_id,price,description,images,stock,active,featured,is_on_promotion,promotion_price,promotion_starts_at,promotion_ends_at,categories(id,name)'
    )
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching products:', error);
    return [];
  }

  return data ?? [];
}

export async function getProductForAdminById(id: number): Promise<any | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .select('id,active,images')
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

export async function getActiveProductCategoryById(id: number): Promise<any | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('categories')
    .select('id, slug')
    .eq('id', id)
    .eq('active', true)
    .in('slug', VALID_PRODUCT_CATEGORY_SLUGS)
    .maybeSingle();

  if (error) throw error;
  return data;
}

// Criar produto
export async function createProduct(productData: {
  name: string;
  slug: string;
  category_id: number;
  price: number;
  description: string;
  images: string[];
  stock: number;
  featured: boolean;
  active?: boolean;
  is_on_promotion?: boolean;
  promotion_price?: number | null;
  promotion_starts_at?: string | null;
  promotion_ends_at?: string | null;
}): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .insert([{ ...productData, active: productData.active ?? true }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Atualizar produto
export async function updateProduct(
  id: number,
  productData: Partial<{
    name: string;
    price: number;
    description: string;
    images: string[];
    stock: number;
    featured: boolean;
    active: boolean;
    slug: string;
    is_on_promotion: boolean;
    promotion_price: number | null;
    promotion_starts_at: string | null;
    promotion_ends_at: string | null;
    category_id: number;
  }>
): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .update(productData)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function deleteProduct(id: number): Promise<void> {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('products')
    .delete()
    .eq('id', id);

  if (error) throw error;
}

// Listar histórico de vendas
export async function getSalesHistory(filters?: {
  payment_method?: string;
  status?: string;
  start_date?: string;
  end_date?: string;
}): Promise<any[]> {
  const supabase = getSupabaseClient();
  
  let query = supabase
    .from('vendas')
    .select('*')
    .order('criado_em', { ascending: false });

  if (filters?.payment_method) {
    query = query.eq('forma_pagamento', filters.payment_method);
  }
  if (filters?.status) {
    query = query.eq('status', filters.status);
  }
  if (filters?.start_date) {
    query = query.gte('criado_em', filters.start_date);
  }
  if (filters?.end_date) {
    query = query.lte('criado_em', filters.end_date);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching sales history:', error);
    return [];
  }

  return data ?? [];
}

// Listar problemas de conserto
export async function getRepairProblems(): Promise<any[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('problemas_conserto')
    .select('*')
    .order('name', { ascending: true });

  if (error) {
    console.error('Error fetching repair problems:', error);
    return [];
  }

  return data ?? [];
}

export async function createRepairProblem(name: string): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('problemas_conserto')
    .insert([{ name, active: true }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRepairProblem(id: number, active: boolean): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('problemas_conserto')
    .update({ active })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getRepairPrices(): Promise<any[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('precos_conserto')
    .select('id,aparelho_modelo,problema_id,preco_min,preco_max,active,problemas_conserto(name)')
    .order('aparelho_modelo', { ascending: true });

  if (error) {
    console.error('Error fetching repair prices:', error);
    return [];
  }

  return data ?? [];
}

export async function createRepairPriceMapping(mapping: {
  aparelho_modelo: string;
  problema_id: number;
  preco_min: number;
  preco_max: number;
}): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('precos_conserto')
    .insert([{ ...mapping, active: true }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateRepairPriceMapping(id: number, update: Partial<{
  preco_min: number;
  preco_max: number;
  active: boolean;
}>): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('precos_conserto')
    .update(update)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getScheduleRules(): Promise<any[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('horarios_disponiveis')
    .select('*')
    .order('day_of_week', { ascending: true })
    .order('start_time', { ascending: true });

  if (error) {
    console.error('Error fetching schedule rules:', error);
    return [];
  }

  return data ?? [];
}

export async function createScheduleRule(rule: {
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
}): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('horarios_disponiveis')
    .insert([{ ...rule, active: true }])
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function updateScheduleRule(id: number, update: Partial<{
  day_of_week: number;
  start_time: string;
  end_time: string;
  slot_duration_minutes: number;
  active: boolean;
}>): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('horarios_disponiveis')
    .update(update)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

// Listar agendamentos de conserto
export async function getRepairAppointments(filters?: {
  status?: string;
}): Promise<any[]> {
  const supabase = getSupabaseClient();

  let query = supabase
    .from('agendamentos_conserto')
    .select('*')
    .order('data_horario', { ascending: true });

  if (filters?.status) {
    query = query.eq('status', filters.status);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching repair appointments:', error);
    return [];
  }

  return data ?? [];
}

// Marcar agendamento de conserto como concluído
export async function completeRepairAppointment(id: number): Promise<any> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('agendamentos_conserto')
    .update({ status: 'concluído', data_conclusao: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;
  return data;
}

