import { NextResponse } from 'next/server';
import { createOrder, updateOrderPreference } from '../../../../lib/orders';
import { createPreference, getBackUrls, getNotificationUrl, getPaymentMethodConfig } from '../../../../lib/mercadopago';

export async function POST(request: Request) {
  const payload = await request.json();

  const { items, deliveryMethod, address, paymentMethod, deliveryPrice, totalAmount } = payload;

  if (!Array.isArray(items) || items.length === 0) {
    return NextResponse.json({ error: 'Carrinho vazio' }, { status: 400 });
  }

  if (!['pickup', 'home'].includes(deliveryMethod)) {
    return NextResponse.json({ error: 'Método de entrega inválido' }, { status: 400 });
  }

  if (!['pix', 'card'].includes(paymentMethod)) {
    return NextResponse.json({ error: 'Forma de pagamento inválida' }, { status: 400 });
  }

  if (deliveryMethod === 'home' && (!address || typeof address !== 'string' || address.trim().length === 0)) {
    return NextResponse.json({ error: 'Endereço de entrega obrigatório' }, { status: 400 });
  }

  const orderId = await createOrder({
    items,
    deliveryMethod,
    address,
    paymentMethod,
    deliveryPrice,
    totalAmount,
  });

  const preferenceBody = {
    items: items.map((item: any) => ({
      title: item.name,
      quantity: item.quantity,
      unit_price: item.unit_price,
      currency_id: 'BRL',
      category_id: item.category,
    })),
    external_reference: `order-${orderId}`,
    payment_methods: getPaymentMethodConfig(paymentMethod),
    back_urls: getBackUrls(),
    auto_return: 'approved',
    notification_url: getNotificationUrl(),
    statement_descriptor: 'CM SMART',
    shipments: {
      mode: 'not_specified',
      cost: deliveryPrice || 0,
    },
  };

  try {
    const pref = await createPreference(preferenceBody);

    if (!pref || !pref.id || !pref.init_point) {
      throw new Error('Resposta inválida do Mercado Pago');
    }

    await updateOrderPreference(orderId, pref.id);

    return NextResponse.json({ init_point: pref.init_point });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Erro ao criar preferência' }, { status: 500 });
  }
}
