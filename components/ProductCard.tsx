'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Product } from '../lib/products';

interface ProductCardProps {
  product: Product;
  index?: number;
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatPromotionCountdown(endAt: string) {
  const endDate = new Date(endAt);
  const remainingMs = endDate.getTime() - Date.now();
  if (remainingMs <= 0) return 'Expirou';
  const hours = Math.floor(remainingMs / (1000 * 60 * 60));
  if (hours >= 24) {
    const days = Math.ceil(hours / 24);
    return `${days} dia${days > 1 ? 's' : ''} restantes`;
  }
  return `${Math.max(1, hours)}h restantes`;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isImageInView, setIsImageInView] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const cardRef = useRef<HTMLAnchorElement>(null);

  const validImages = useMemo(() => {
    return Array.isArray(product.images)
      ? product.images.filter((image): image is string => typeof image === 'string' && image.trim().length > 0)
      : [];
  }, [product.images]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsImageInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          setIsVisible(true);
        }
      },
      { threshold: 0.1 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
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

  useEffect(() => {
    setCurrentImageIndex(0);
  }, [product.slug, validImages.length]);

  useEffect(() => {
    if (validImages.length < 2 || prefersReducedMotion || !isImageInView) return;

    const interval = window.setInterval(() => {
      setCurrentImageIndex((currentIndex) => (currentIndex + 1) % validImages.length);
    }, 3000);

    return () => window.clearInterval(interval);
  }, [isImageInView, prefersReducedMotion, validImages.length]);

  const promotionActive =
    product.is_on_promotion &&
    !!product.promotion_ends_at &&
    new Date(product.promotion_ends_at) > new Date();
  const hasPromoPrice =
    promotionActive &&
    product.promotion_price !== undefined &&
    product.promotion_price !== null &&
    product.promotion_price > 0 &&
    product.promotion_price < product.price;

  const displayedPrice = hasPromoPrice ? product.promotion_price! : product.price;
  const displayedPriceStr = formatPrice(displayedPrice);
  const oldPriceStr = formatPrice(product.price);

  return (
    <Link
      href={`/vendas/produto/${product.slug}`}
      ref={cardRef}
      className={`group block overflow-hidden rounded-xl border border-border-dark bg-bg-card shadow-lg transition-all duration-300 sm:rounded-2xl
        ${isVisible ? 'animate-fade-in-up opacity-100' : 'translate-y-8 opacity-0'}
        hover:-translate-y-1 hover:border-accent-red hover:shadow-xl hover:shadow-accent-red/10
        focus-visible:outline-offset-2`}
      style={{
        animationDelay: isVisible ? `${index * 50}ms` : '0ms',
      }}
    >
      <div className="relative h-32 overflow-hidden bg-bg-dark sm:aspect-[4/3] sm:h-auto">
        {validImages.length > 0 ? (
          validImages.map((image, imageIndex) => (
            <img
              key={`${product.slug}-${image}-${imageIndex}`}
              src={image}
              alt={product.name}
              className={`absolute inset-0 h-full w-full object-cover transition duration-700 group-hover:scale-105 ${
                imageIndex === currentImageIndex ? 'opacity-100' : 'opacity-0'
              } ${prefersReducedMotion ? 'duration-0' : ''}`}
            />
          ))
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-bg-dark px-3 text-center font-space-grotesk text-sm font-600 text-text-tertiary">
            {product.name}
          </div>
        )}

        <div className="absolute right-2 top-2 z-10 flex flex-col gap-1.5 sm:right-4 sm:top-4 sm:gap-2">
          {promotionActive ? (
            <span className="rounded-full bg-emerald-500 px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-white sm:px-3 sm:text-[10px] sm:tracking-[0.2em]">
              Promoção
            </span>
          ) : product.featured ? (
            <span className="rounded-full bg-accent-red px-2 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-text-primary sm:px-3 sm:text-[10px] sm:tracking-[0.2em]">
              Destaque
            </span>
          ) : null}
        </div>
      </div>

      <div className="space-y-2 p-3 sm:space-y-3 sm:p-6">
        <div className="flex items-center justify-between gap-2 font-jetbrains-mono text-[10px] sm:text-sm">
          <span className="truncate uppercase tracking-[0.12em] text-accent-red sm:tracking-wider">
            {product.category.name}
          </span>
          <span className={`shrink-0 font-medium ${product.stock > 0 ? 'text-text-secondary' : 'text-accent-red'}`}>
            {product.stock > 0 ? `${product.stock} un.` : 'Esgotado'}
          </span>
        </div>

        <h3 className="line-clamp-2 font-space-grotesk text-[15px] font-600 leading-tight text-text-primary sm:text-xl">
          {product.name}
        </h3>

        <p className="line-clamp-1 font-inter text-xs leading-5 text-text-secondary sm:line-clamp-2 sm:text-sm">
          {product.description}
        </p>

        <div className="space-y-2 pt-1 sm:pt-2">
          <div className="flex items-end gap-2 sm:gap-3">
            {hasPromoPrice ? (
              <div>
                <p className="text-[11px] text-text-secondary line-through sm:text-sm">R$ {oldPriceStr}</p>
                <p className="text-[15px] font-700 text-accent-red sm:text-xl">R$ {displayedPriceStr}</p>
              </div>
            ) : (
              <div className="font-jetbrains-mono text-[15px] font-700 text-accent-red sm:text-xl">
                R$ {displayedPriceStr}
              </div>
            )}
          </div>

          {promotionActive && (
            <div className="rounded-xl bg-emerald-50 px-2 py-1.5 text-[9px] font-medium uppercase tracking-[0.12em] text-emerald-700 sm:rounded-2xl sm:px-3 sm:py-2 sm:text-xs sm:tracking-[0.2em]">
              Oferta • {product.promotion_ends_at ? formatPromotionCountdown(product.promotion_ends_at) : ''}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}
