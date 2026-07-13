import { createHmac } from 'crypto';

function getAccessToken() {
  const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
  if (!token) {
    throw new Error('Missing MERCADOPAGO_ACCESS_TOKEN environment variable.');
  }
  return token;
}

function getWebhookSecret() {
  const secret = process.env.MERCADOPAGO_WEBHOOK_SECRET;
  if (!secret) {
    throw new Error('Missing MERCADOPAGO_WEBHOOK_SECRET environment variable.');
  }
  return secret;
}

export function getNotificationUrl() {
  const notificationUrl = process.env.MERCADOPAGO_NOTIFICATION_URL;
  if (!notificationUrl) {
    throw new Error('Missing MERCADOPAGO_NOTIFICATION_URL environment variable.');
  }
  return notificationUrl;
}

function getSiteUrl() {
  return process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000';
}

export function getBackUrls() {
  const siteUrl = getSiteUrl();
  return {
    success: `${siteUrl}/checkout?status=approved`,
    failure: `${siteUrl}/checkout?status=failed`,
    pending: `${siteUrl}/checkout?status=pending`,
  };
}

export function getPaymentMethodConfig(paymentMethod: 'pix' | 'card') {
  if (paymentMethod === 'pix') {
    return {
      excluded_payment_types: [
        { id: 'credit_card' },
        { id: 'debit_card' },
        { id: 'prepaid_card' },
        { id: 'ticket' },
        { id: 'atm' },
        { id: 'bank_transfer' },
      ],
      excluded_payment_methods: [],
    };
  }

  return {
    excluded_payment_types: [
      { id: 'ticket' },
      { id: 'atm' },
      { id: 'bank_transfer' },
      { id: 'digital_wallet' },
      { id: 'prepaid_card' },
    ],
    excluded_payment_methods: [{ id: 'pix' }],
  };
}

export async function createPreference(body: any) {
  const accessToken = getAccessToken();

  const response = await fetch('https://api.mercadopago.com/checkout/preferences', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Mercado Pago preference creation failed: ${response.status} ${errorBody}`);
  }

  return response.json();
}

export function verifyWebhookSignature(signature: string | null, rawBody: string) {
  if (!signature) {
    return false;
  }

  const secret = getWebhookSecret();
  const normalizedSignature = signature.trim();
  const expectedBase64 = createHmac('sha256', secret).update(rawBody).digest('base64');
  const expectedHex = createHmac('sha256', secret).update(rawBody).digest('hex');

  const strippedSignature = normalizedSignature.startsWith('sha256=')
    ? normalizedSignature.slice(7)
    : normalizedSignature;

  return strippedSignature === expectedBase64 || strippedSignature === expectedHex;
}

export async function fetchPayment(id: string) {
  const accessToken = getAccessToken();

  const response = await fetch(`https://api.mercadopago.com/v1/payments/${encodeURIComponent(id)}`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`Mercado Pago payment fetch failed: ${response.status} ${errorBody}`);
  }

  return response.json();
}
