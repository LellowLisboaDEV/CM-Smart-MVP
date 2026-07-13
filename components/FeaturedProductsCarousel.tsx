'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Product } from '../lib/products';
import ProductCard from './ProductCard';

const AUTOPLAY_INTERVAL_MS = 10000;

interface FeaturedProductsCarouselProps {
  products: Product[];
}

function getGroupSize() {
  if (typeof window === 'undefined') return 4;
  return window.matchMedia('(min-width: 1024px)').matches ? 8 : 4;
}

export default function FeaturedProductsCarousel({ products }: FeaturedProductsCarouselProps) {
  const [groupSize, setGroupSize] = useState(4);
  const [currentGroup, setCurrentGroup] = useState(0);
  const [isPointerPaused, setIsPointerPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [interactionVersion, setInteractionVersion] = useState(0);

  useEffect(() => {
    const updateGroupSize = () => {
      setGroupSize(getGroupSize());
    };

    updateGroupSize();
    window.addEventListener('resize', updateGroupSize);
    return () => window.removeEventListener('resize', updateGroupSize);
  }, []);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const updateMotionPreference = () => {
      setPrefersReducedMotion(mediaQuery.matches);
    };

    updateMotionPreference();
    mediaQuery.addEventListener('change', updateMotionPreference);
    return () => mediaQuery.removeEventListener('change', updateMotionPreference);
  }, []);

  const groups = useMemo(() => {
    const chunks: Product[][] = [];
    for (let index = 0; index < products.length; index += groupSize) {
      chunks.push(products.slice(index, index + groupSize));
    }
    return chunks;
  }, [products, groupSize]);

  useEffect(() => {
    setCurrentGroup((group) => Math.min(group, Math.max(groups.length - 1, 0)));
  }, [groups.length]);

  const hasNavigation = groups.length > 1;

  useEffect(() => {
    if (!hasNavigation || isPointerPaused || prefersReducedMotion) return;

    const timer = window.setInterval(() => {
      setCurrentGroup((group) => (group === groups.length - 1 ? 0 : group + 1));
    }, AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timer);
  }, [groups.length, hasNavigation, interactionVersion, isPointerPaused, prefersReducedMotion]);

  if (products.length === 0) {
    return null;
  }

  const visibleProducts = groups[currentGroup] ?? [];

  const markManualInteraction = () => {
    setInteractionVersion((version) => version + 1);
  };

  const goToPreviousGroup = () => {
    markManualInteraction();
    setCurrentGroup((group) => (group === 0 ? groups.length - 1 : group - 1));
  };

  const goToNextGroup = () => {
    markManualInteraction();
    setCurrentGroup((group) => (group === groups.length - 1 ? 0 : group + 1));
  };

  const goToGroup = (group: number) => {
    markManualInteraction();
    setCurrentGroup(group);
  };

  return (
    <div
      className="space-y-4 rounded-[18px] border border-border-dark bg-[linear-gradient(180deg,_rgba(255,43,61,0.06),_rgba(18,18,22,0.92))] p-3 shadow-[0_18px_40px_-28px_rgba(255,43,61,0.35)] sm:space-y-6 sm:p-5 lg:p-6"
      onMouseEnter={() => setIsPointerPaused(true)}
      onMouseLeave={() => setIsPointerPaused(false)}
    >
      {hasNavigation && (
        <div className="flex items-center justify-between gap-3">
          <p className="font-jetbrains-mono text-[11px] uppercase tracking-[0.18em] text-text-secondary">
            Grupo {currentGroup + 1} de {groups.length}
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goToPreviousGroup}
              aria-label="Ver grupo anterior de destaques"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-dark bg-bg-card text-text-primary transition hover:border-accent-red hover:text-accent-red"
            >
              ←
            </button>
            <button
              type="button"
              onClick={goToNextGroup}
              aria-label="Ver próximo grupo de destaques"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-border-dark bg-bg-card text-text-primary transition hover:border-accent-red hover:text-accent-red"
            >
              →
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
        {visibleProducts.map((product, index) => (
          <ProductCard key={`${currentGroup}-${product.slug}`} product={product} index={index} />
        ))}
      </div>

      {hasNavigation && (
        <div className="flex items-center justify-center gap-2">
          {groups.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToGroup(index)}
              aria-label={`Ver grupo ${index + 1} de destaques`}
              className={`h-2 rounded-full transition-all ${
                currentGroup === index ? 'w-6 bg-accent-red' : 'w-2 bg-border-dark hover:bg-text-tertiary'
              }`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
