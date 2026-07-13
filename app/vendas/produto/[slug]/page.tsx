import { notFound } from 'next/navigation';
import { getProductBySlug } from '../../../../lib/products';
import AddToCartButton from '../../../../components/AddToCartButton';

interface ProductPageProps {
  params: {
    slug: string;
  };
}

function formatPrice(value: number) {
  return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatRemainingTime(endAt: string) {
  const endDate = new Date(endAt);
  const diff = endDate.getTime() - Date.now();
  if (diff <= 0) return 'Expirou';
  const hours = Math.floor(diff / (1000 * 60 * 60));
  if (hours >= 24) {
    const days = Math.ceil(hours / 24);
    return `${days} dia${days > 1 ? 's' : ''} restantes`;
  }
  return `${Math.max(1, hours)}h restantes`;
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProductBySlug(params.slug);

  if (!product) {
    notFound();
  }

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

  return (
    <section className="mx-auto max-w-5xl space-y-8 rounded-3xl bg-white p-6 shadow-sm sm:p-10">
      <div className="grid gap-8 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-6">
          <div className="overflow-hidden rounded-[2rem] bg-slate-100">
            <img src={product.images[0]} alt={product.name} className="h-full w-full object-cover" />
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {product.images.slice(0, 3).map((image) => (
              <div key={image} className="overflow-hidden rounded-3xl bg-slate-100">
                <img src={image} alt={product.name} className="h-28 w-full object-cover" />
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Produto</p>
            <h1 className="mt-3 text-3xl font-semibold text-slate-900">{product.name}</h1>
            <p className="mt-4 text-slate-600">{product.category.name} · {product.stock > 0 ? 'Em estoque' : 'Indisponível'}</p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-[0.25em] text-slate-500">Preço</p>
                <div className="mt-2 space-y-2">
                  {hasPromoPrice ? (
                    <>
                      <p className="text-sm text-slate-500 line-through">R$ {formatPrice(product.price)}</p>
                      <p className="text-3xl font-semibold text-slate-900">R$ {formatPrice(product.promotion_price!)}</p>
                    </>
                  ) : (
                    <p className="text-3xl font-semibold text-slate-900">R$ {formatPrice(product.price)}</p>
                  )}
                </div>
              </div>
              <span className={`rounded-full px-3 py-1 text-sm font-semibold ${product.stock > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'}`}>
                {product.stock > 0 ? `${product.stock} em estoque` : 'Esgotado'}
              </span>
            </div>

            {promotionActive && product.promotion_ends_at && (
              <div className="mt-6 rounded-3xl bg-emerald-50 p-4 text-sm text-emerald-700">
                <p className="font-semibold">Oferta por tempo limitado</p>
                <p>{formatRemainingTime(product.promotion_ends_at)}</p>
              </div>
            )}

            <div className="mt-6">
              <AddToCartButton
                product={{
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  price: hasPromoPrice ? product.promotion_price! : product.price,
                  image: product.images[0] ?? '',
                  stock: product.stock,
                  category: product.category,
                }}
              />
            </div>
          </div>

          <div className="space-y-4 rounded-3xl border border-slate-200 bg-slate-50 p-6">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-slate-500">Descrição</p>
              <p className="mt-3 text-slate-600">{product.description}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
