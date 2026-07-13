'use client';

import { useState } from 'react';
import { useCart, type CartProduct } from '../context/CartContext';

interface AddToCartButtonProps {
  product: CartProduct;
}

export default function AddToCartButton({ product }: AddToCartButtonProps) {
  const { addItem } = useCart();
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    if (product.stock <= 0) return;
    addItem(product, 1);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <button
      type="button"
      onClick={handleAdd}
      disabled={product.stock <= 0}
      className="inline-flex items-center justify-center rounded-lg bg-accent-red text-text-primary px-6 py-3 font-space-grotesk text-sm font-700 uppercase tracking-wider transition hover:bg-opacity-90 disabled:cursor-not-allowed disabled:bg-text-tertiary disabled:opacity-50 focus-visible:outline-offset-2"
    >
      {product.stock > 0 ? (added ? '✓ Adicionado' : 'Adicionar ao carrinho') : 'Sem estoque'}
    </button>
  );
}
