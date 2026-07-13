import { NextResponse } from 'next/server';
import { fetchPayment, verifyWebhookSignature } from '../../../../lib/mercadopago';
import { updateOrderStatus } from '../../../../lib/orders';
import { createSaleFromOrder } from '../../../../lib/sales';

async function handleWebhook(request: Request) {
  const rawBody = await request.text();
  const signature =
    request.headers.get('x-meli-signature') ||
    request.headers.get('x-hook-signature') ||
    request.headers.get('x-mercadopago-signature');

  if (!verifyWebhookSignature(signature, rawBody)) {
    return NextResponse.json({ error: 'Invalid webhook signature' }, { status: 401 });
  }

  let body: any;
  try {
    body = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Invalid JSON payload' }, { status: 400 });
  }

  const paymentId = body.data?.id || body.id;

  if (!paymentId) {
    return NextResponse.json({ error: 'Missing payment id' }, { status: 400 });
  }

  const payment = await fetchPayment(paymentId);

  if (!payment || !payment.external_reference) {
    return NextResponse.json({ error: 'Invalid payment response' }, { status: 400 });
  }

  const externalReference = String(payment.external_reference);
  const orderIdMatch = externalReference.match(/order-(\d+)/);
  const orderId = orderIdMatch ? Number(orderIdMatch[1]) : null;

  if (!orderId) {
    return NextResponse.json({ error: 'Invalid external reference' }, { status: 400 });
  }

  await updateOrderStatus(orderId, String(payment.id), String(payment.status));

  if (payment.status === 'approved') {
    await createSaleFromOrder(orderId);
  }

  return NextResponse.json({ ok: true });
}

export async function POST(request: Request) {
  return handleWebhook(request);
}

export async function GET() {
  return NextResponse.json({ error: 'Method not allowed' }, { status: 405 });
}
