'use client';

import { useMemo, useState } from 'react';
import type { Product } from '../lib/products';
import ProductCard from './ProductCard';

interface ProductCatalogClientProps {
  products: Product[];
  categories: string[];
}

function isPromotionActive(product: Product) {
  return (
    product.is_on_promotion &&
    product.promotion_ends_at &&
    new Date(product.promotion_ends_at) > new Date()
  );
}

export default function ProductCatalogClient({ products, categories }: ProductCatalogClientProps) {
  const [selectedCategory, setSelectedCategory] = useState('Todos');

  const categoryOptions = ['Todos', 'Promoções', ...categories];

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'Todos') {
      return products;
    }
    if (selectedCategory === 'Promoções') {
      return products.filter(isPromotionActive);
    }
    return products.filter((product) => product.category.name === selectedCategory);
  }, [products, selectedCategory]);

  return (
    <div className="space-y-4 sm:space-y-8">
      <div className="-mx-3 overflow-x-auto px-3 pb-1 sm:mx-0 sm:px-0 sm:pb-2">
        <div className="flex w-max min-w-full flex-nowrap items-center gap-2 sm:gap-3">
          {categoryOptions.map((category) => (
            <button
              key={category}
              type="button"
              onClick={() => setSelectedCategory(category)}
              className={`shrink-0 rounded-full border px-3 py-2 font-jetbrains-mono text-[11px] font-600 uppercase tracking-[0.12em] transition-all duration-200 focus-visible:outline-offset-2 sm:px-4 sm:py-2.5 sm:text-sm sm:tracking-wider ${
                selectedCategory === category
                  ? 'border-accent-red bg-accent-red text-text-primary shadow-lg shadow-accent-red/20'
                  : 'border-border-dark text-text-secondary hover:border-accent-red hover:text-accent-red'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">
        {filteredProducts.map((product, index) => (
          <ProductCard key={product.slug} product={product} index={index} />
        ))}
      </div>

      {filteredProducts.length === 0 && (
        <div className="rounded-xl border border-border-dark bg-bg-card p-6 text-center sm:rounded-2xl sm:p-8">
          <p className="font-inter text-text-secondary">
            Nenhum produto ativo encontrado nesta categoria.
          </p>
        </div>
      )}
    </div>
  );
}
