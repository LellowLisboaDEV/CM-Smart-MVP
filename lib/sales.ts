import { getSupabaseClient } from './supabaseClient';

export interface SaleItem {
  product_id: number | null;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
}

export interface MonthlySalesSummary {
  forma_pagamento: string;
  total_vendido: number;
  comissao: number;
  vendas_count: number;
}

export async function createSaleFromOrder(orderId: number) {
  const supabase = getSupabaseClient();

  const { data: existingSale, error: existingError } = await supabase
    .from('vendas')
    .select('id')
    .eq('order_id', orderId)
    .eq('status', 'pago')
    .limit(1)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existingSale) {
    return;
  }

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .select('id, customer_id, customer_name, customer_cpf, customer_email, customer_phone, delivery_method, payment_method, total_amount')
    .eq('id', orderId)
    .single();

  if (orderError || !order) {
    throw orderError ?? new Error('Pedido não encontrado');
  }

  const { data: items, error: itemsError } = await supabase
    .from('order_items')
    .select('product_id, product_name, quantity, unit_price, total_price')
    .eq('order_id', orderId);

  if (itemsError) {
    throw itemsError;
  }

  const salePayload = {
    order_id: order.id,
    cliente_id: order.customer_id,
    produtos: items ?? [],
    valor_total: order.total_amount,
    forma_pagamento: order.payment_method,
    status: 'pago',
    tipo_entrega: order.delivery_method,
    cpf_cliente: order.customer_cpf ?? null,
    criado_em: new Date().toISOString(),
  };

  const { error: insertError } = await supabase.from('vendas').insert([salePayload]);

  if (insertError) {
    throw insertError;
  }
}

export async function createCanceledSale(originalSaleId: number) {
  const supabase = getSupabaseClient();

  const { data: originalSale, error: originalError } = await supabase
    .from('vendas')
    .select('order_id, cliente_id, produtos, valor_total, forma_pagamento, tipo_entrega, cpf_cliente')
    .eq('id', originalSaleId)
    .single();

  if (originalError || !originalSale) {
    throw originalError ?? new Error('Venda original não encontrada');
  }

  const canceledPayload = {
    order_id: originalSale.order_id,
    original_sale_id: originalSaleId,
    cliente_id: originalSale.cliente_id,
    produtos: originalSale.produtos,
    valor_total: originalSale.valor_total,
    forma_pagamento: originalSale.forma_pagamento,
    status: 'cancelado',
    tipo_entrega: originalSale.tipo_entrega,
    cpf_cliente: originalSale.cpf_cliente,
    criado_em: new Date().toISOString(),
  };

  const { error: insertError } = await supabase.from('vendas').insert([canceledPayload]);

  if (insertError) {
    throw insertError;
  }
}

export async function getMonthlySalesSummary(year: number, month: number): Promise<MonthlySalesSummary[]> {
  const supabase = getSupabaseClient();

  const startDate = new Date(Date.UTC(year, month - 1, 1)).toISOString();
  const endDate = new Date(Date.UTC(year, month, 1)).toISOString();

  const { data, error } = await supabase.rpc('monthly_sales_summary', {
    year_param: year,
    month_param: month,
  });

  if (error) {
    throw error;
  }

  return (data ?? []) as MonthlySalesSummary[];
}
