import { NextRequest, NextResponse } from 'next/server';
import { withAdminAuth } from '@/lib/authMiddleware';
import {
  deleteProduct,
  getActiveProductCategoryById,
  getProductForAdminById,
  updateProduct,
} from '@/lib/admin';
import { deleteProductImage } from '@/lib/storage';
import { isValidPrice, isValidSlug, isValidStock } from '@/lib/product-utils';

function parseProductId(id: string) {
  const productId = parseInt(id, 10);
  return Number.isInteger(productId) && productId > 0 ? productId : null;
}

function isActiveToggleOnly(body: Record<string, unknown>) {
  const keys = Object.keys(body);
  return keys.length === 1 && keys[0] === 'active' && typeof body.active === 'boolean';
}

function getDuplicateSlugResponse() {
  return NextResponse.json(
    { error: 'duplicate_slug', message: 'Este slug ja esta em uso.' },
    { status: 409 }
  );
}

async function handleUpdate(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const productId = parseProductId(params.id);
    if (!productId) {
      return NextResponse.json(
        { error: 'invalid_product_id', message: 'Produto invalido.' },
        { status: 400 }
      );
    }

    const body = await request.json();

    if (isActiveToggleOnly(body)) {
      const product = await updateProduct(productId, { active: body.active });
      return NextResponse.json(product);
    }

    if (!body.name || !body.name.trim()) {
      return NextResponse.json(
        { error: 'name_required', message: 'O nome do produto e obrigatorio.' },
        { status: 400 }
      );
    }

    if (!body.description || !body.description.trim()) {
      return NextResponse.json(
        { error: 'description_required', message: 'A descricao e obrigatoria.' },
        { status: 400 }
      );
    }

    if (!body.slug || !body.slug.trim()) {
      return NextResponse.json(
        { error: 'slug_required', message: 'O slug e obrigatorio.' },
        { status: 400 }
      );
    }

    const slug = body.slug.toLowerCase().trim();
    if (!isValidSlug(slug)) {
      return NextResponse.json(
        { error: 'invalid_slug', message: 'O slug contem caracteres invalidos.' },
        { status: 400 }
      );
    }

    const price = Math.round(Number(body.price) * 100) / 100;
    if (!isValidPrice(price)) {
      return NextResponse.json(
        { error: 'invalid_price', message: 'O preco deve ser maior que zero.' },
        { status: 400 }
      );
    }

    const stock = Number(body.stock);
    if (!isValidStock(stock)) {
      return NextResponse.json(
        { error: 'invalid_stock', message: 'O estoque deve ser um numero inteiro nao negativo.' },
        { status: 400 }
      );
    }

    const categoryId = Number(body.category_id);
    if (!Number.isInteger(categoryId) || categoryId < 1) {
      return NextResponse.json(
        { error: 'category_required', message: 'Selecione uma categoria valida.' },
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

    const existingProduct = await getProductForAdminById(productId);
    if (!existingProduct) {
      return NextResponse.json(
        { error: 'product_not_found', message: 'Produto nao encontrado.' },
        { status: 404 }
      );
    }

    const images = Array.isArray(body.images)
      ? body.images.filter((image: unknown): image is string => typeof image === 'string')
      : [];

    let promotionPrice: number | null = null;
    let promotionEndsAt: string | null = null;
    let promotionStartsAt: string | null = null;
    const isOnPromotion = body.is_on_promotion === true;

    if (isOnPromotion) {
      promotionStartsAt = new Date().toISOString();

      if (!body.promotion_ends_at) {
        return NextResponse.json(
          { error: 'promotion_end_required', message: 'Escolha uma data de expiracao para a promocao.' },
          { status: 400 }
        );
      }

      const endDate = new Date(body.promotion_ends_at);
      if (Number.isNaN(endDate.getTime()) || endDate <= new Date()) {
        return NextResponse.json(
          { error: 'invalid_promotion_end', message: 'A data de expiracao da promocao e invalida ou passada.' },
          { status: 400 }
        );
      }
      promotionEndsAt = endDate.toISOString();

      if (body.promotion_price !== undefined && body.promotion_price !== null && body.promotion_price !== '') {
        promotionPrice = Math.round(Number(body.promotion_price) * 100) / 100;
        if (!isValidPrice(promotionPrice) || promotionPrice >= price) {
          return NextResponse.json(
            { error: 'invalid_promotion_price', message: 'O preco promocional deve ser menor que o preco normal.' },
            { status: 400 }
          );
        }
      }
    }

    const product = await updateProduct(productId, {
      name: body.name.trim(),
      slug,
      category_id: categoryId,
      price,
      stock,
      description: body.description.trim(),
      images,
      featured: body.featured === true,
      active: typeof body.active === 'boolean' ? body.active : existingProduct.active,
      is_on_promotion: isOnPromotion,
      promotion_price: promotionPrice,
      promotion_starts_at: promotionStartsAt,
      promotion_ends_at: promotionEndsAt,
    });

    const previousImages = Array.isArray(existingProduct.images) ? existingProduct.images : [];
    const removedImages = previousImages.filter((image: string) => !images.includes(image));
    await Promise.all(removedImages.map((image: string) => deleteProductImage(image)));

    return NextResponse.json(product);
  } catch (error: any) {
    console.error('Update product error:', error);

    if (error?.code === '23505' || error?.message?.includes('duplicate')) {
      return getDuplicateSlugResponse();
    }

    return NextResponse.json(
      { error: 'product_update_failed', message: error.message || 'Erro ao atualizar produto' },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleUpdate(request, { params });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  return handleUpdate(request, { params });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const auth = await withAdminAuth(request);

  if (!auth.isValid) {
    return auth.response;
  }

  try {
    const productId = parseProductId(params.id);
    if (!productId) {
      return NextResponse.json(
        { error: 'invalid_product_id', message: 'Produto invalido.' },
        { status: 400 }
      );
    }

    const product = await getProductForAdminById(productId);
    if (!product) {
      return NextResponse.json(
        { error: 'product_not_found', message: 'Produto nao encontrado.' },
        { status: 404 }
      );
    }

    if (product.active) {
      return NextResponse.json(
        { error: 'product_must_be_inactive', message: 'Inative o produto antes de excluir.' },
        { status: 400 }
      );
    }

    await deleteProduct(productId);

    const images = Array.isArray(product.images) ? product.images : [];
    await Promise.all(images.map((image: string) => deleteProductImage(image)));

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error('Delete product error:', error);

    if (error?.code === '23503') {
      return NextResponse.json(
        {
          error: 'product_has_relationships',
          message: 'Nao foi possivel excluir porque o produto possui vinculos no banco.',
        },
        { status: 409 }
      );
    }

    return NextResponse.json(
      {
        error: 'product_delete_failed',
        message: error.message || 'Erro ao excluir produto',
      },
      { status: 500 }
    );
  }
}
