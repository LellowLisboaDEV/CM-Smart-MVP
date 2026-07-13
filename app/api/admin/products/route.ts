import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import { createProduct, getActiveProductCategoryById, getAllProductsForAdmin } from '@/lib/admin';
import { isValidPrice, isValidStock, isValidSlug } from '@/lib/product-utils';

export async function GET(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const products = await getAllProductsForAdmin();
    return NextResponse.json(products);
  } catch (error) {
    console.error('Products error:', error);
    return NextResponse.json({ error: 'Erro ao carregar produtos' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const body = await request.json();

    // Validação de dados obrigatórios
    if (!body.name || !body.name.trim()) {
      return NextResponse.json(
        { error: 'name_required', message: 'O nome do produto é obrigatório.' },
        { status: 400 }
      );
    }

    if (!body.description || !body.description.trim()) {
      return NextResponse.json(
        { error: 'description_required', message: 'A descrição é obrigatória.' },
        { status: 400 }
      );
    }

    if (!body.slug || !body.slug.trim()) {
      return NextResponse.json(
        { error: 'slug_required', message: 'O slug é obrigatório.' },
        { status: 400 }
      );
    }

    // Validar slug
    if (!isValidSlug(body.slug)) {
      return NextResponse.json(
        { error: 'invalid_slug', message: 'O slug contém caracteres inválidos.' },
        { status: 400 }
      );
    }

    // Validar preco em reais, compativel com numeric(10,2)
    const price = Math.round(Number(body.price) * 100) / 100;
    if (!isValidPrice(price)) {
      return NextResponse.json(
        { error: 'invalid_price', message: 'O preço deve ser maior que zero.' },
        { status: 400 }
      );
    }

    // Validar estoque
    const stock = Number(body.stock);
    if (!isValidStock(stock)) {
      return NextResponse.json(
        { error: 'invalid_stock', message: 'O estoque deve ser um número inteiro não negativo.' },
        { status: 400 }
      );
    }

    // Validar categoria
    const categoryId = Number(body.category_id);
    if (!Number.isInteger(categoryId) || categoryId < 1) {
      return NextResponse.json(
        { error: 'category_required', message: 'Selecione uma categoria válida.' },
        { status: 400 }
      );
    }

    const category = await getActiveProductCategoryById(categoryId);
    if (!category) {
      return NextResponse.json(
        { error: 'category_required', message: 'Selecione uma categoria valida atual.' },
        { status: 400 }
      );
    }

    // Validação de promoção
    let promotionPrice: number | null = null;
    let promotionEndsAt: string | null = null;
    let promotionStartsAt: string | null = null;

    const isOnPromotion = body.is_on_promotion === true;

    if (isOnPromotion) {
      promotionStartsAt = new Date().toISOString();

      if (body.promotion_ends_at) {
        const endDate = new Date(body.promotion_ends_at);
        if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
          return NextResponse.json(
            { error: 'invalid_promotion_end', message: 'A data de expiração da promoção é inválida ou passada.' },
            { status: 400 }
          );
        }
        promotionEndsAt = endDate.toISOString();
      } else {
        return NextResponse.json(
          { error: 'promotion_end_required', message: 'Escolha uma data de expiração para a promoção.' },
          { status: 400 }
        );
      }

      if (body.promotion_price !== undefined && body.promotion_price !== null && body.promotion_price !== '') {
        promotionPrice = Math.round(Number(body.promotion_price) * 100) / 100;
        if (!isValidPrice(promotionPrice) || promotionPrice >= price) {
          return NextResponse.json(
            { error: 'invalid_promotion_price', message: 'O preço promocional deve ser menor que o preço normal.' },
            { status: 400 }
          );
        }
      }
    }

    // Validar imagens (deve ser array, pode estar vazio)
    if (!Array.isArray(body.images)) {
      body.images = [];
    }

    const product = await createProduct({
      name: body.name.trim(),
      slug: body.slug.toLowerCase().trim(),
      category_id: categoryId,
      price,
      stock,
      description: body.description.trim(),
      images: body.images || [],
      featured: body.featured === true,
      active: body.active === false ? false : true,
      is_on_promotion: isOnPromotion,
      promotion_price: promotionPrice,
      promotion_starts_at: promotionStartsAt,
      promotion_ends_at: promotionEndsAt,
    });

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Create product error:', error);

    // Tratamento específico de erros do Supabase
    if (error.message && error.message.includes('duplicate')) {
      return NextResponse.json(
        { error: 'duplicate_slug', message: 'Este slug já está em uso.' },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { error: 'product_creation_failed', message: error.message || 'Erro ao criar produto.' },
      { status: 500 }
    );
  }
}
