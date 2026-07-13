import ProductCatalogClient from '../../components/ProductCatalogClient';
import { getAllCategories, getAllProducts } from '../../lib/products';

export const dynamic = 'force-dynamic';

export default async function CatalogPage() {
  const [categories, products] = await Promise.all([getAllCategories(), getAllProducts()]);

  return (
    <section className="mx-auto max-w-7xl space-y-4 pb-16 sm:space-y-8 sm:pb-0">
      <div className="relative overflow-hidden rounded-xl border border-border-dark bg-bg-card p-4 sm:rounded-2xl sm:p-12">
        <div
          className="pointer-events-none absolute inset-0 opacity-5"
          style={{
            background: 'radial-gradient(circle at top right, #FF2B3D, transparent)',
          }}
        />

        <div className="relative z-10">
          <p className="font-jetbrains-mono text-[10px] font-600 uppercase tracking-[0.24em] text-accent-red sm:text-sm sm:tracking-[0.3em]">
            Catálogo
          </p>
          <h1 className="mt-2 font-space-grotesk text-2xl font-700 text-text-primary sm:mt-3 sm:text-4xl">
            Produtos
          </h1>
          <p className="mt-3 max-w-2xl font-inter text-sm leading-6 text-text-secondary sm:mt-4 sm:text-lg">
            Explore os produtos disponíveis por categoria e encontre seu próximo aparelho, TV ou acessório.
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-border-dark bg-bg-card p-3 sm:rounded-2xl sm:p-8">
        <ProductCatalogClient categories={categories} products={products} />
      </div>
    </section>
  );
}
