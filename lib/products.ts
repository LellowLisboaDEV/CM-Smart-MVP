import { getSupabaseClient } from './supabaseClient';
import { VALID_PRODUCT_CATEGORIES, VALID_PRODUCT_CATEGORY_SLUGS } from './categories';

export interface Category {
  id: number | null;
  name: string;
  slug: string;
}

export interface Product {
  id: number;
  slug: string;
  name: string;
  category: Category;
  price: number;
  description: string;
  images: string[];
  stock: number;
  featured: boolean;
  active: boolean;
  is_on_promotion?: boolean;
  promotion_price?: number | null;
  promotion_starts_at?: string | null;
  promotion_ends_at?: string | null;
}

const PUBLIC_CATEGORIES = VALID_PRODUCT_CATEGORIES;
const PUBLIC_CATEGORY_SLUGS = VALID_PRODUCT_CATEGORY_SLUGS;

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  cpf: string;
  password_hash: string;
  created_at: string;
}

export interface Admin {
  id: string;
  name: string;
  email: string;
  password_hash: string;
  totp_secret: string;
  created_at: string;
}

function mapProduct(row: any): Product {
  const category = row.categories
    ? {
        id: row.categories.id,
        name: row.categories.name,
        slug: row.categories.slug,
      }
    : {
        id: null,
        name: 'Sem categoria',
        slug: 'sem-categoria',
      };

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category,
    price: Number(row.price),
    description: row.description,
    images: row.images ?? [],
    stock: row.stock,
    featured: row.featured,
    active: row.active,
    is_on_promotion: row.is_on_promotion ?? false,
    promotion_price:
      row.promotion_price !== undefined && row.promotion_price !== null
        ? Number(row.promotion_price)
        : null,
    promotion_starts_at: row.promotion_starts_at ?? null,
    promotion_ends_at: row.promotion_ends_at ?? null,
  };
}

export async function getAllCategories(): Promise<string[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('categories')
    .select('name,slug')
    .eq('active', true)
    .in('slug', PUBLIC_CATEGORY_SLUGS)
    .order('name', { ascending: true });

  if (error) {
    throw error;
  }

  const categoriesBySlug = new Map((data ?? []).map((category) => [category.slug, category.name]));

  return PUBLIC_CATEGORIES.map((category) => ({
    ...category,
    name: categoriesBySlug.get(category.slug) ?? category.name,
  })).map((category) => category.name);
}

export async function getAllProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .select(
      'id,slug,name,price,description,images,stock,featured,active,is_on_promotion,promotion_price,promotion_starts_at,promotion_ends_at,categories(id,name,slug)'
    )
    .eq('active', true)
    .order('featured', { ascending: false })
    .order('name', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapProduct);
}

export async function getFeaturedProducts(): Promise<Product[]> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .select(
      'id,slug,name,price,description,images,stock,featured,active,is_on_promotion,promotion_price,promotion_starts_at,promotion_ends_at,categories(id,name,slug)'
    )
    .eq('active', true)
    .eq('featured', true)
    .order('name', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []).map(mapProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const supabase = getSupabaseClient();
  const { data, error } = await supabase
    .from('products')
    .select(
      'id,slug,name,price,description,images,stock,featured,active,is_on_promotion,promotion_price,promotion_starts_at,promotion_ends_at,categories(id,name,slug)'
    )
    .eq('slug', slug)
    .eq('active', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? mapProduct(data) : null;
}
