export const VALID_PRODUCT_CATEGORIES = [
  { name: 'Celulares e Smartphones', slug: 'celulares-e-smartphones' },
  { name: 'Acessórios', slug: 'acessorios' },
  { name: 'Informática', slug: 'informatica' },
  { name: 'Áudio, TV e Vídeo', slug: 'audio-tv-e-video' },
] as const;

export const VALID_PRODUCT_CATEGORY_SLUGS = VALID_PRODUCT_CATEGORIES.map(
  (category) => category.slug
);

export function isValidProductCategorySlug(slug: string) {
  return VALID_PRODUCT_CATEGORY_SLUGS.includes(
    slug as (typeof VALID_PRODUCT_CATEGORY_SLUGS)[number]
  );
}
