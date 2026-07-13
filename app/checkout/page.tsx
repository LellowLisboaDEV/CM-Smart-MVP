'use client';

import { useMemo, useState } from 'react';
import { useCart } from '../../context/CartContext';

const DELIVERY_FEE = 25.0;
const storeAddress = 'Rua Principal, 123, Centro, Prudentópolis - PR';
const whatsappNumber = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '5599999999999';

function formatCurrency(value: number) {
  const [reais, centavos] = value
    .toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .split(',');
  return { reais, centavos, full: `R$ ${reais},${centavos}` };
}

export default function CheckoutPage() {
  const { items, subtotal, clearCart } = useCart();
  const [deliveryMethod, setDeliveryMethod] = useState<'pickup' | 'home'>('pickup');
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'pix' | 'card' | 'boleto'>('pix');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [showBoletoModal, setShowBoletoModal] = useState(false);

  const deliveryPrice = deliveryMethod === 'home' ? DELIVERY_FEE : 0;
  const total = subtotal + deliveryPrice;

  const itemCount = useMemo(() => items.reduce((sum, item) => sum + item.quantity, 0), [items]);

  const handleCheckout = async () => {
    setErrorMessage('');

    if (items.length === 0) {
      setErrorMessage('O carrinho está vazio.');
      return;
    }

    if (deliveryMethod === 'home' && address.trim().length === 0) {
      setErrorMessage('Informe o endereço de entrega.');
      return;
    }

    if (paymentMethod === 'boleto') {
      setShowBoletoModal(true);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('/api/mercadopago/create-preference', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          items: items.map((item) => ({
            productId: item.id,
            slug: item.slug,
            name: item.name,
            quantity: item.quantity,
            unit_price: item.price,
            category: item.category.name,
          })),
          deliveryMethod,
          address: deliveryMethod === 'home' ? address.trim() : null,
          paymentMethod,
          deliveryPrice,
          totalAmount: total,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erro ao criar preferência de pagamento.');
      }

      if (!result.init_point) {
        throw new Error('Resposta inválida do Mercado Pago.');
      }

      clearCart();
      window.location.href = result.init_point;
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : 'Falha ao iniciar pagamento');
    } finally {
      setLoading(false);
    }
  };

  const whatsappMessage = encodeURIComponent(
    `Olá, quero pagar meu pedido no boleto.%0A%0AProdutos:%0A${items
      .map((item) => `- ${item.name} x${item.quantity} = ${formatCurrency(item.price * item.quantity).full}`)
      .join('%0A')}%0A%0ATotal: ${formatCurrency(total).full}%0A%0AEntrega: ${deliveryMethod === 'home' ? 'Em casa' : 'Retirar na loja'}${
      deliveryMethod === 'home' ? `%0AEndereço: ${address}` : ''
    }`
  );

  const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`;

  const totalFormatted = formatCurrency(total);
  const subtotalFormatted = formatCurrency(subtotal);
  const deliveryFormatted = formatCurrency(deliveryPrice);

  return (
    <section className="mx-auto max-w-7xl space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-border-dark bg-bg-card p-8 sm:p-10">
        <p className="font-jetbrains-mono text-sm font-600 uppercase tracking-[0.3em] text-accent-red">Checkout</p>
        <h1 className="mt-3 font-space-grotesk text-3xl sm:text-4xl font-700 text-text-primary">Finalizar compra</h1>
        <p className="mt-4 font-inter text-text-secondary">Escolha entrega e forma de pagamento. Cartão e Pix abrem o checkout do Mercado Pago.</p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr]">
        {/* Coluna esquerda: Entrega e Pagamento */}
        <div className="space-y-8">
          {/* Entrega */}
          <div className="rounded-lg border border-border-dark bg-bg-card p-6 sm:p-8">
            <h2 className="font-space-grotesk text-xl font-700 text-text-primary">Entrega</h2>
            <div className="mt-6 space-y-3">
              <label className="flex items-start gap-4 rounded-lg border border-border-dark bg-bg-dark/30 px-5 py-4 cursor-pointer hover:bg-bg-dark/50 transition">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === 'pickup'}
                  onChange={() => setDeliveryMethod('pickup')}
                  className="mt-1 h-5 w-5 accent-accent-red"
                />
                <div className="flex-1">
                  <div className="font-space-grotesk font-600 text-text-primary">Retirar na loja</div>
                  <div className="font-inter text-sm text-text-secondary mt-1">{storeAddress}</div>
                </div>
              </label>

              <label className="flex items-start gap-4 rounded-lg border border-border-dark bg-bg-dark/30 px-5 py-4 cursor-pointer hover:bg-bg-dark/50 transition">
                <input
                  type="radio"
                  name="delivery"
                  checked={deliveryMethod === 'home'}
                  onChange={() => setDeliveryMethod('home')}
                  className="mt-1 h-5 w-5 accent-accent-red"
                />
                <div className="flex-1">
                  <div className="font-space-grotesk font-600 text-text-primary">Entregar em casa</div>
                  <div className="font-inter text-sm text-text-secondary mt-1">Taxa de R$ {DELIVERY_FEE.toFixed(2).replace('.', ',')}</div>
                </div>
              </label>
            </div>

            {deliveryMethod === 'home' && (
              <div className="mt-6 pt-6 border-t border-border-dark">
                <label className="block font-jetbrains-mono text-sm font-600 text-text-primary uppercase">Endereço</label>
                <input
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  className="mt-3 w-full rounded-lg border border-border-dark bg-bg-dark text-text-primary px-4 py-3 font-inter text-sm outline-none focus:border-accent-red transition"
                  placeholder="Rua, número, bairro, cidade"
                />
              </div>
            )}
          </div>

          {/* Pagamento */}
          <div className="rounded-lg border border-border-dark bg-bg-card p-6 sm:p-8">
            <h2 className="font-space-grotesk text-xl font-700 text-text-primary">Pagamento</h2>
            <div className="mt-6 space-y-3">
              {[
                { id: 'pix', name: 'Pix', desc: 'Pagamento rápido via Pix.' },
                { id: 'card', name: 'Cartão de Crédito', desc: 'Via Mercado Pago.' },
                { id: 'boleto', name: 'Boleto', desc: 'Negociar com a loja via WhatsApp.' },
              ].map((method) => (
                <label key={method.id} className="flex items-start gap-4 rounded-lg border border-border-dark bg-bg-dark/30 px-5 py-4 cursor-pointer hover:bg-bg-dark/50 transition">
                  <input
                    type="radio"
                    name="payment"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id as 'pix' | 'card' | 'boleto')}
                    className="mt-1 h-5 w-5 accent-accent-red"
                  />
                  <div>
                    <div className="font-space-grotesk font-600 text-text-primary">{method.name}</div>
                    <div className="font-inter text-sm text-text-secondary mt-1">{method.desc}</div>
                  </div>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Coluna direita: Resumo */}
        <div className="rounded-lg border border-border-dark bg-bg-card p-6 sm:p-8 h-fit sticky top-8">
          <h2 className="font-space-grotesk text-xl font-700 text-text-primary">Resumo do pedido</h2>
          
          <div className="mt-6 space-y-3 max-h-48 overflow-y-auto pr-2">
            {items.map((item) => (
              <div key={item.slug} className="flex items-start justify-between gap-3 pb-3 border-b border-border-dark last:border-0">
                <div className="flex-1 min-w-0">
                  <p className="font-inter font-medium text-text-primary truncate">{item.name}</p>
                  <p className="font-jetbrains-mono text-xs text-text-secondary mt-1">{item.quantity}x {formatCurrency(item.price).full}</p>
                </div>
                <p className="font-jetbrains-mono text-sm font-600 text-accent-red whitespace-nowrap">
                  {formatCurrency(item.price * item.quantity).full}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-6 border-t border-border-dark space-y-2">
            <div className="flex items-center justify-between font-inter text-sm text-text-secondary">
              <span>Subtotal</span>
              <span>{subtotalFormatted.full}</span>
            </div>
            <div className="flex items-center justify-between font-inter text-sm text-text-secondary">
              <span>Entrega</span>
              <span>{deliveryFormatted.full}</span>
            </div>
            <div className="flex items-center justify-between mt-4 pt-4 border-t border-border-dark">
              <span className="font-jetbrains-mono text-sm font-600 text-text-secondary uppercase">Total</span>
              <div className="font-jetbrains-mono text-lg font-700">
                <span className="text-text-secondary">R$ </span>
                <span className="text-accent-red">{totalFormatted.reais}</span>
                <span className="text-text-tertiary">,{totalFormatted.centavos}</span>
              </div>
            </div>
          </div>

          {errorMessage && (
            <div className="mt-6 rounded-lg border border-accent-red bg-bg-dark/50 px-4 py-3">
              <p className="font-inter text-sm text-accent-red">{errorMessage}</p>
            </div>
          )}

          <button
            type="button"
            onClick={handleCheckout}
            disabled={loading}
            className="mt-6 w-full rounded-lg bg-accent-red text-text-primary px-5 py-3.5 font-space-grotesk text-sm font-700 uppercase tracking-wider transition hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-offset-2"
          >
            {loading ? 'Processando...' : 'Confirmar pagamento'}
          </button>
        </div>
      </div>

      {/* Modal Boleto */}
      {showBoletoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-bg-dark/80 backdrop-blur-sm px-4 py-6">
          <div className="w-full max-w-lg rounded-lg border border-border-dark bg-bg-card p-8 shadow-2xl">
            <h2 className="font-space-grotesk text-2xl font-700 text-text-primary">Pagamento por boleto</h2>
            <p className="mt-4 font-inter text-text-secondary">
              O boleto será enviado por WhatsApp. Você pode negociar os detalhes do pagamento com o dono da loja.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-end">
              <button 
                type="button" 
                onClick={() => setShowBoletoModal(false)} 
                className="font-space-grotesk rounded-lg border border-border-dark text-text-secondary px-5 py-2.5 text-sm font-600 uppercase tracking-wider hover:text-accent-red hover:border-accent-red transition focus-visible:outline-offset-2"
              >
                Cancelar
              </button>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="font-space-grotesk rounded-lg bg-emerald-600 text-text-primary px-5 py-2.5 text-sm font-600 uppercase tracking-wider text-center hover:bg-emerald-700 transition focus-visible:outline-offset-2"
              >
                Enviar via WhatsApp
              </a>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
