import Link from 'next/link';
import FeaturedProductsCarousel from '../components/FeaturedProductsCarousel';
import { getFeaturedProducts } from '../lib/products';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const featuredProducts = await getFeaturedProducts();

  return (
    <main className="bg-bg-dark text-text-primary">
      <section className="w-full">
        <div className="hero-card relative m-2 overflow-hidden rounded-[16px] border border-[rgba(255,43,61,0.25)] bg-[linear-gradient(135deg,_#1a0608_0%,_#2d0a0e_30%,_#1a0608_60%,_#0f0305_100%)] shadow-[0_0_0_1px_rgba(255,43,61,0.08),0_24px_48px_-12px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,43,61,0.15)] sm:m-3 sm:rounded-[20px] lg:m-5">
          <div className="mx-auto max-w-7xl px-5 py-7 sm:px-6 sm:py-9 lg:px-12 lg:py-14">
            <div className="max-w-[680px]">
              <p className="font-jetbrains-mono text-[10px] uppercase tracking-[0.26em] text-accent-red sm:text-[11px] sm:tracking-[0.32em]">
                CM SMART
              </p>
              <h1 className="mt-3 font-space-grotesk text-[30px] font-700 leading-[1.05] text-text-primary sm:mt-5 sm:text-5xl">
                Tudo em tecnologia,
                do acessório ao iPhone.
              </h1>
              <p className="mt-4 max-w-[560px] text-[14px] leading-6 text-text-secondary sm:mt-5 sm:text-base sm:leading-8">
                Capinhas, carregadores, fones, caixas de som, TVs e celulares em um só lugar. Loja física em Prudentópolis, com compra pelo site ou atendimento presencial.
              </p>

              <div className="mt-6 flex flex-col gap-3 sm:mt-10 sm:flex-row sm:items-center sm:gap-4">
                <Link
                  href="/vendas"
                  className="inline-flex w-full items-center justify-center rounded-[10px] bg-accent-red px-5 py-3 text-center font-space-grotesk text-sm font-semibold text-text-primary transition duration-200 hover:brightness-[0.88] sm:w-auto sm:px-6 sm:py-4"
                >
                  Ir para Loja
                </Link>
                <Link
                  href="/assistencia"
                  className="inline-flex w-full items-center justify-center rounded-[10px] border border-border-dark bg-bg-card px-5 py-3 text-center font-space-grotesk text-sm font-semibold text-text-primary transition duration-200 hover:border-accent-red hover:text-accent-red sm:w-auto sm:px-6 sm:py-4"
                >
                  Agendar Conserto
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {featuredProducts.length > 0 && (
        <section className="mx-auto max-w-[1500px] px-4 py-8 sm:px-6 sm:py-[48px] lg:px-10 xl:px-14">
          <div className="mb-6 flex flex-col gap-4 sm:mb-10 sm:gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-[760px]">
              <p className="font-jetbrains-mono text-[10px] uppercase tracking-[0.26em] text-accent-red sm:text-[11px] sm:tracking-[0.3em]">
                Destaques
              </p>
              <h2 className="mt-2 font-space-grotesk text-[22px] font-700 text-text-primary sm:mt-3 lg:text-[32px]">
                Produtos em destaque
              </h2>
            </div>
            <Link
              href="/vendas"
              className="inline-flex items-center gap-2 text-[12px] font-jetbrains-mono uppercase tracking-[0.18em] text-text-secondary transition hover:text-text-primary"
            >
              Ver todos <span aria-hidden="true">→</span>
            </Link>
          </div>

          <FeaturedProductsCarousel products={featuredProducts} />
        </section>
      )}

      <section className="mx-auto max-w-[1200px] px-4 py-8 sm:px-6 sm:py-[48px] lg:px-[80px] lg:py-[48px]">
        <div className="space-y-6 sm:space-y-8">
          <div className="max-w-[720px]">
            <p className="font-jetbrains-mono text-[10px] uppercase tracking-[0.26em] text-accent-red sm:text-[11px] sm:tracking-[0.3em]">
              Por que a CM Smart?
            </p>
            <h2 className="mt-2 font-space-grotesk text-[22px] font-700 text-text-primary sm:mt-3 lg:text-[32px]">
              Conserto e compra com confiança
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 sm:gap-4 lg:grid-cols-3">
            <div className="rounded-[12px] border border-border-dark bg-bg-card p-5 sm:p-6">
              <div className="text-[26px] sm:text-[28px]">🔧</div>
              <h3 className="mt-3 font-space-grotesk text-[16px] font-600 text-text-primary sm:mt-4">
                Assistência técnica
              </h3>
              <p className="mt-2 text-[14px] leading-6 text-text-secondary sm:mt-3">
                Diagnóstico e conserto com técnico especializado em Prudentópolis.
              </p>
            </div>

            <div className="rounded-[12px] border border-border-dark bg-bg-card p-5 sm:p-6">
              <div className="text-[26px] sm:text-[28px]">📱</div>
              <h3 className="mt-3 font-space-grotesk text-[16px] font-600 text-text-primary sm:mt-4">
                Todos os celulares, expertise em iPhone
              </h3>
              <p className="mt-2 text-[14px] leading-6 text-text-secondary sm:mt-3">
                Trabalhamos com todas as marcas e modelos. Para iPhones, somos referência na região, com venda, conserto e suporte especializado.
              </p>
            </div>

            <div className="rounded-[12px] border border-border-dark bg-bg-card p-5 sm:p-6">
              <div className="text-[26px] sm:text-[28px]">🚚</div>
              <h3 className="mt-3 font-space-grotesk text-[16px] font-600 text-text-primary sm:mt-4">
                Retire ou receba
              </h3>
              <p className="mt-2 text-[14px] leading-6 text-text-secondary sm:mt-3">
                Compre pelo site e retire na loja ou receba em casa.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
