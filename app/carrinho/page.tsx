'use client';

import Link from 'next/link';
import { useCart } from '../../context/CartContext';

export default function CartPage() {
  const { items, subtotal, updateQuantity, removeItem, totalItems } = useCart();

  if (items.length === 0) {
    return (
      <section className="mx-auto max-w-4xl rounded-2xl border border-border-dark bg-bg-card p-8 sm:p-12">
        <p className="font-jetbrains-mono text-sm font-600 uppercase tracking-[0.3em] text-accent-red">Carrinho</p>
        <h1 className="mt-3 font-space-grotesk text-3xl sm:text-4xl font-700 text-text-primary">Seu carrinho</h1>
        <p className="mt-4 font-inter text-text-secondary">Ainda não há itens no carrinho. Navegue na loja para adicionar produtos.</p>
        <Link href="/vendas" className="mt-8 inline-flex rounded-lg bg-accent-red text-text-primary px-6 py-3 font-space-grotesk font-600 uppercase tracking-wider hover:bg-opacity-90 transition focus-visible:outline-offset-2">
          Ir para a loja
        </Link>
      </section>
    );
  }

  const [reais, centavos] = subtotal
    .toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
    .split(',');

  return (
    <section className="mx-auto max-w-6xl space-y-8">
      {/* Header */}
      <div className="rounded-2xl border border-border-dark bg-bg-card p-8 sm:p-10">
        <p className="font-jetbrains-mono text-sm font-600 uppercase tracking-[0.3em] text-accent-red">Carrinho</p>
        <h1 className="mt-3 font-space-grotesk text-3xl sm:text-4xl font-700 text-text-primary">Seu carrinho</h1>
        <p className="mt-4 font-inter text-text-secondary">Revise os produtos antes de seguir para o checkout.</p>
      </div>

      {/* Itens */}
      <div className="space-y-4">
        {items.map((item) => (
          <div key={item.slug} className="grid gap-4 rounded-lg border border-border-dark bg-bg-card/50 p-6 sm:grid-cols-[120px_1fr_auto]">
            <img src={item.image} alt={item.name} className="h-28 w-full rounded-lg object-cover" />
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-space-grotesk text-lg font-600 text-text-primary">{item.name}</h2>
                  <p className="font-jetbrains-mono text-sm text-accent-red uppercase tracking-wide">{item.category.name}</p>
                </div>
                <button
                  type="button"
                  onClick={() => removeItem(item.slug)}
                  className="font-inter text-sm font-medium text-accent-red hover:text-accent-red/80 transition focus-visible:outline-offset-2"
                >
                  Remover
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2 rounded-full border border-border-dark bg-transparent px-3 py-2 text-sm">
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.slug, item.quantity - 1)}
                    className="text-text-secondary hover:text-accent-red transition"
                  >
                    −
                  </button>
                  <span className="font-jetbrains-mono text-text-primary font-600 min-w-[2rem] text-center">{item.quantity}</span>
                  <button
                    type="button"
                    onClick={() => updateQuantity(item.slug, item.quantity + 1)}
                    className="text-text-secondary hover:text-accent-red transition"
                  >
                    +
                  </button>
                </div>
                <span className="font-jetbrains-mono text-sm text-text-secondary">
                  R$ {(item.price * item.quantity).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Resumo */}
      <div className="rounded-lg border border-border-dark bg-bg-card p-6 sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-inter text-sm text-text-secondary">Itens no carrinho</p>
            <p className="font-space-grotesk text-2xl sm:text-3xl font-700 text-text-primary">{totalItems} item(s)</p>
          </div>
          <div className="text-right">
            <p className="font-inter text-sm text-text-secondary">Subtotal</p>
            <div className="font-jetbrains-mono text-2xl sm:text-3xl font-700">
              <span className="text-text-secondary">R$ </span>
              <span className="text-accent-red">{reais}</span>
              <span className="text-text-tertiary">,{centavos}</span>
            </div>
          </div>
        </div>
        <Link href="/checkout" className="mt-8 inline-flex w-full items-center justify-center rounded-lg bg-accent-red text-text-primary px-6 py-3.5 font-space-grotesk text-sm font-700 uppercase tracking-wider hover:bg-opacity-90 transition sm:w-auto focus-visible:outline-offset-2">
          Ir para checkout
        </Link>
      </div>
    </section>
  );
}
