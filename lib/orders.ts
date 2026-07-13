import { getSupabaseClient } from './supabaseClient';

export interface CheckoutItem {
  productId: number;
  slug: string;
  name: string;
  quantity: number;
  unit_price: number;
  category: string;
}

export interface OrderPayload {
  items: CheckoutItem[];
  deliveryMethod: 'pickup' | 'home';
  address?: string;
  paymentMethod: 'pix' | 'card';
  deliveryPrice: number;
  totalAmount: number;
  customerName?: string;
  customerCpf?: string;
  customerEmail?: string;
  customerPhone?: string;
}

export async function createOrder(payload: OrderPayload) {
  const supabase = getSupabaseClient();
  const orderResponse = await supabase
    .from('orders')
    .insert([
      {
        customer_name: payload.customerName || 'Cliente não autenticado',
        customer_cpf: payload.customerCpf || null,
        customer_email: payload.customerEmail || null,
        customer_phone: payload.customerPhone || null,
        delivery_method: payload.deliveryMethod,
        delivery_address: payload.address || null,
        delivery_price: payload.deliveryPrice,
        payment_method: payload.paymentMethod,
        payment_status: 'pending',
        status: 'pending',
        total_amount: payload.totalAmount,
      },
    ])
    .select('id')
    .single();

  if (orderResponse.error || !orderResponse.data) {
    throw orderResponse.error ?? new Error('Falha ao criar pedido');
  }

  const orderId = orderResponse.data.id;

  const orderItems = payload.items.map((item) => ({
    order_id: orderId,
    product_id: item.productId,
    product_name: item.name,
    quantity: item.quantity,
    unit_price: item.unit_price,
    total_price: item.unit_price * item.quantity,
  }));

  const itemsResponse = await supabase.from('order_items').insert(orderItems);

  if (itemsResponse.error) {
    throw itemsResponse.error;
  }

  return orderId;
}

export async function updateOrderPreference(orderId: number, preferenceId: string) {
  const supabase = getSupabaseClient();
  const { error } = await supabase
    .from('orders')
    .update({ mercado_pago_preference_id: preferenceId })
    .eq('id', orderId);

  if (error) {
    throw error;
  }
}

export async function updateOrderStatus(orderId: number, paymentId: string, paymentStatus: string) {
  const supabase = getSupabaseClient();
  const status = paymentStatus === 'approved' ? 'paid' : paymentStatus === 'pending' ? 'pending' : 'cancelled';
  const { error } = await supabase
    .from('orders')
    .update({ payment_status: paymentStatus, status, mercado_pago_payment_id: paymentId })
    .eq('id', orderId);

  if (error) {
    throw error;
  }
}
