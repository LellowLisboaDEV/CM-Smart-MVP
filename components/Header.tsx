import Link from 'next/link';
import { UserRound } from 'lucide-react';

export default function Header() {
  return (
    <header className="sticky top-0 z-40 border-b border-border-dark/80 bg-bg-dark/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2 whitespace-nowrap font-space-grotesk text-xl font-700 text-text-primary transition hover:text-accent-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 focus-visible:ring-offset-[#0A0A0C] sm:text-2xl"
        >
          <span
            aria-hidden="true"
            className="inline-flex h-2.5 w-2.5 rounded-full bg-accent-red shadow-[0_0_0_6px_rgba(255,43,61,0.18)] motion-safe:animate-pulse"
          />
          <span>CM Smart</span>
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          <nav className="flex items-center gap-1 rounded-full border border-border-dark/80 bg-bg-card/70 px-1.5 py-1 backdrop-blur-sm">
            <Link
              href="/vendas"
              className="rounded-full px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-border-dark hover:text-text-primary sm:px-4"
            >
              Loja
            </Link>
            <Link
              href="/assistencia"
              className="rounded-full px-3 py-2 text-sm font-medium text-text-secondary transition hover:bg-border-dark hover:text-text-primary sm:px-4"
            >
              Assistência
            </Link>
          </nav>

          <Link
            href="/cliente/conta"
            aria-label="Minha conta"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-border-dark/80 bg-bg-card/70 text-text-secondary transition hover:border-accent-red hover:text-accent-red"
          >
            <UserRound aria-hidden="true" className="h-5 w-5 shrink-0" strokeWidth={1.9} />
          </Link>
        </div>
      </div>
    </header>
  );
}
