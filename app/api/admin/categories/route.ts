import { NextResponse } from 'next/server';
import {
  isValidProductCategorySlug,
  VALID_PRODUCT_CATEGORIES,
  VALID_PRODUCT_CATEGORY_SLUGS,
} from '@/lib/categories';
import { getSupabaseClient } from '@/lib/supabaseClient';

type CategoryRow = {
  id: number | null;
  name: string;
  slug: string;
};

function fallbackCategories(): CategoryRow[] {
  return VALID_PRODUCT_CATEGORIES.map((category) => ({ ...category, id: null }));
}

function normalizeCategories(categories: unknown): CategoryRow[] {
  if (!Array.isArray(categories)) return [];

  return categories
    .map((category: any) => ({
      id: Number.isInteger(category?.id) && category.id > 0 ? category.id : null,
      name: typeof category?.name === 'string' ? category.name : '',
      slug: typeof category?.slug === 'string' ? category.slug : '',
    }))
    .filter((category) => category.name && isValidProductCategorySlug(category.slug));
}

async function fetchActiveProductCategories() {
  const supabase = getSupabaseClient();

  return supabase
    .from('categories')
    .select('id, name, slug')
    .eq('active', true)
    .in('slug', VALID_PRODUCT_CATEGORY_SLUGS)
    .order('name', { ascending: true });
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data: categories, error } = await fetchActiveProductCategories();

    if (error) {
      console.error('Error fetching categories:', error);
      return NextResponse.json(
        {
          categories: fallbackCategories(),
          error: 'Nao foi possivel carregar categorias do banco.',
        },
        { status: 200 }
      );
    }

    const activeCategories = normalizeCategories(categories);
    const existingSlugs = new Set(activeCategories.map((category) => category.slug));
    const missingCategories = VALID_PRODUCT_CATEGORIES.filter(
      (category) => !existingSlugs.has(category.slug)
    );

    if (missingCategories.length > 0) {
      const { error: upsertError } = await supabase
        .from('categories')
        .upsert(
          missingCategories.map((category) => ({ ...category, active: true })),
          { onConflict: 'slug' }
        );

      if (upsertError) {
        console.error('Error upserting default categories:', upsertError);
        return NextResponse.json(
          {
            categories: activeCategories.length > 0 ? activeCategories : fallbackCategories(),
            error: 'Nao foi possivel criar categorias padrao automaticamente.',
          },
          { status: 200 }
        );
      }

      const { data: reloadedCategories, error: reloadError } = await fetchActiveProductCategories();

      if (reloadError) {
        console.error('Error reloading categories after upsert:', reloadError);
        return NextResponse.json(
          {
            categories: activeCategories.length > 0 ? activeCategories : fallbackCategories(),
            error: 'Categorias padrao criadas, mas nao foi possivel recarregar a lista.',
          },
          { status: 200 }
        );
      }

      const normalizedReloadedCategories = normalizeCategories(reloadedCategories);
      return NextResponse.json({
        categories: normalizedReloadedCategories.length > 0
          ? normalizedReloadedCategories
          : fallbackCategories(),
      });
    }

    return NextResponse.json({
      categories: activeCategories.length > 0 ? activeCategories : fallbackCategories(),
    });
  } catch (error) {
    console.error('Categories error:', error);
    return NextResponse.json(
      {
        categories: fallbackCategories(),
        error: 'Erro inesperado ao carregar categorias.',
      },
      { status: 200 }
    );
  }
}
