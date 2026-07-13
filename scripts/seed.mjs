import dotenv from 'dotenv';
import { createClient } from '@supabase/supabase-js';

dotenv.config({ path: '.env.local' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseServiceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseServiceRoleKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
}

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, {
  auth: {
    persistSession: false,
  },
});

async function seed() {
  console.log('Iniciando seed do Supabase...');

  const categories = [
    { name: 'Celulares e Smartphones', slug: 'celulares-e-smartphones' },
    { name: 'Acessórios', slug: 'acessorios' },
    { name: 'Informática', slug: 'informatica' },
    { name: 'Áudio, TV e Vídeo', slug: 'audio-tv-e-video' },
  ];

  const { data: insertedCategories, error: categoryError } = await supabase
    .from('categories')
    .upsert(categories, { onConflict: 'slug' })
    .select('id,slug,name');

  if (categoryError) {
    throw categoryError;
  }

  const categoryMap = new Map(insertedCategories.map((category) => [category.slug, category.id]));

  const products = [
    {
      slug: 'iphone-14-pro',
      name: 'iPhone 14 Pro',
      category_id: categoryMap.get('celulares-e-smartphones'),
      price: 5999,
      description: 'Smartphone Apple com tela Super Retina XDR, camera tripla e desempenho para uso diario e profissional.',
      images: [
        'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1510557880182-3f8a3c013c55?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 5,
      featured: true,
      active: true,
    },
    {
      slug: 'samsung-galaxy-s23',
      name: 'Samsung Galaxy S23',
      category_id: categoryMap.get('celulares-e-smartphones'),
      price: 4299,
      description: 'Smartphone Android com tela AMOLED, camera avancada e bateria para o dia todo.',
      images: [
        'https://images.unsplash.com/photo-1512499617640-c2f999018b72?auto=format&fit=crop&w=1200&q=80',
        'https://images.unsplash.com/photo-1523475496153-3d6cc5fb8615?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 3,
      featured: false,
      active: true,
    },
    {
      slug: 'smart-tv-55',
      name: 'Smart TV 55" 4K',
      category_id: categoryMap.get('audio-tv-e-video'),
      price: 3299,
      description: 'TV 55 polegadas 4K com conectividade smart, som imersivo e design fino.',
      images: [
        'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 2,
      featured: false,
      active: true,
    },
    {
      slug: 'soundbar-300w',
      name: 'Soundbar 300W',
      category_id: categoryMap.get('audio-tv-e-video'),
      price: 899,
      description: 'Barra de som compacta com subwoofer integrado para filmes e musicas com graves poderosos.',
      images: [
        'https://images.unsplash.com/photo-1512496015851-a9c4f75b1f01?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 10,
      featured: false,
      active: true,
    },
    {
      slug: 'capinha-iphone',
      name: 'Capinha iPhone Flex',
      category_id: categoryMap.get('acessorios'),
      price: 79,
      description: 'Capinha resistente e flexivel com textura antiderrapante para proteger seu aparelho.',
      images: [
        'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 25,
      featured: true,
      active: true,
    },
    {
      slug: 'carregador-rapido',
      name: 'Carregador Rapido USB-C',
      category_id: categoryMap.get('acessorios'),
      price: 149,
      description: 'Carregador rapido 30W com cabo USB-C para iPhone e Android.',
      images: [
        'https://images.unsplash.com/photo-1512496015851-a9c4f75b1f01?auto=format&fit=crop&w=1200&q=80',
      ],
      stock: 18,
      featured: false,
      active: true,
    },
  ];

  const { error: productError } = await supabase
    .from('products')
    .upsert(products, { onConflict: 'slug' });

  if (productError) {
    throw productError;
  }

  console.log('Seed concluido com sucesso.');
}

seed().catch((error) => {
  console.error('Erro ao executar seed:', error.message || error);
  process.exit(1);
});
