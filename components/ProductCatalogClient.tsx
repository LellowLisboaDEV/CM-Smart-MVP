'use client';

import { useMemo, useState } from 'react';
import type { Product } from '../lib/products';
import ProductCard from './ProductCard';
import ProductFiltersDrawer, { type ProductFilters } from './ProductFiltersDrawer';

interface ProductCatalogClientProps { products: Product[]; categories: string[]; }

function isPromotionActive(product: Product) {
  return Boolean(product.is_on_promotion && product.promotion_ends_at && new Date(product.promotion_ends_at) > new Date());
}

function getDisplayedPrice(product: Product) {
  const hasPromotionPrice = isPromotionActive(product) && product.promotion_price != null && product.promotion_price > 0 && product.promotion_price < product.price;
  return hasPromotionPrice ? product.promotion_price! : product.price;
}

function normalizeText(value: string) { return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR'); }

function parseFilterPrice(value: string) {
  if (!value.trim()) return undefined;
  if (!/\d/.test(value)) return null;
  let normalized = value.trim();
  if (normalized.includes(',')) normalized = normalized.replace(/\./g, '').replace(',', '.');
  else { const parts = normalized.split('.'); if (parts.length > 2) normalized = `${parts.slice(0, -1).join('')}.${parts[parts.length - 1]}`; }
  const parsed = Number(normalized);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : null;
}

const emptyFilters: ProductFilters = { query: '', category: '', promotionsOnly: false, minPrice: '', maxPrice: '' };

export default function ProductCatalogClient({ products, categories }: ProductCatalogClientProps) {
  const [filters, setFilters] = useState<ProductFilters>(emptyFilters);
  const [draftFilters, setDraftFilters] = useState<ProductFilters>(emptyFilters);
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [filterError, setFilterError] = useState('');
  const activeFiltersCount = [filters.query.trim(), filters.category, filters.promotionsOnly, filters.minPrice.trim(), filters.maxPrice.trim()].filter(Boolean).length;

  const openFilters = () => { setDraftFilters(filters); setFilterError(''); setIsFiltersOpen(true); };
  const applyFilters = () => {
    const minPrice = parseFilterPrice(draftFilters.minPrice);
    const maxPrice = parseFilterPrice(draftFilters.maxPrice);
    if (minPrice === null || maxPrice === null) { setFilterError('Informe um preço válido para continuar.'); return; }
    if (minPrice !== undefined && maxPrice !== undefined && minPrice > maxPrice) { setFilterError('O preço mínimo não pode ser maior que o preço máximo.'); return; }
    setFilters(draftFilters); setFilterError(''); setIsFiltersOpen(false);
  };
  const clearFilters = () => { setFilters(emptyFilters); setDraftFilters(emptyFilters); setFilterError(''); };

  const filteredProducts = useMemo(() => {
    const query = normalizeText(filters.query.trim());
    const minPrice = parseFilterPrice(filters.minPrice);
    const maxPrice = parseFilterPrice(filters.maxPrice);
    return products.filter((product) => {
      const matchesQuery = !query || normalizeText(`${product.name} ${product.description ?? ''}`).includes(query);
      const matchesCategory = !filters.category || product.category.name === filters.category;
      const matchesPromotion = !filters.promotionsOnly || isPromotionActive(product);
      const displayedPrice = getDisplayedPrice(product);
      return matchesQuery && matchesCategory && matchesPromotion && (typeof minPrice !== 'number' || displayedPrice >= minPrice) && (typeof maxPrice !== 'number' || displayedPrice <= maxPrice);
    });
  }, [filters, products]);

  return <div className="space-y-4 sm:space-y-8">
    <div className="flex items-center justify-between gap-3">
      <p className="font-inter text-sm text-text-secondary">{filteredProducts.length} {filteredProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}</p>
      <button type="button" onClick={openFilters} className="inline-flex shrink-0 items-center gap-2 rounded-xl border border-border-dark bg-bg-dark px-4 py-3 font-jetbrains-mono text-xs font-700 uppercase tracking-wider text-text-primary transition hover:border-accent-red hover:text-accent-red focus-visible:outline-offset-2"><svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="M4 6h16M7 12h10m-7 6h4" /></svg>Filtros{activeFiltersCount > 0 ? ` (${activeFiltersCount})` : ''}</button>
    </div>
    <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-3">{filteredProducts.map((product, index) => <ProductCard key={product.slug} product={product} index={index} />)}</div>
    {filteredProducts.length === 0 && <div className="rounded-xl border border-border-dark bg-bg-card p-6 text-center sm:rounded-2xl sm:p-8"><p className="font-inter text-text-secondary">Nenhum produto encontrado com os filtros selecionados.</p>{activeFiltersCount > 0 && <button type="button" onClick={clearFilters} className="mt-3 font-jetbrains-mono text-xs font-700 uppercase tracking-wider text-accent-red hover:underline">Limpar filtros</button>}</div>}
    <ProductFiltersDrawer categories={categories} filters={draftFilters} isOpen={isFiltersOpen} error={filterError} onChange={setDraftFilters} onApply={applyFilters} onClear={clearFilters} onClose={() => { setDraftFilters(filters); setFilterError(''); setIsFiltersOpen(false); }} />
  </div>;
}
