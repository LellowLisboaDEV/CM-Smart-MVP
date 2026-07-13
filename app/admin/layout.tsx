'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const handleLogout = async () => {
    await fetch('/api/auth/admin/logout', { method: 'POST' });
    router.push('/admin/login');
  };

  const navItems = [
    { href: '/admin/dashboard', label: 'Dashboard', icon: '📊' },
    { href: '/admin/produtos', label: 'Produtos', icon: '📦' },
    { href: '/admin/vendas', label: 'Vendas', icon: '💰' },
    { href: '/admin/agendamentos', label: 'Agendamentos', icon: '📅' },
    { href: '/admin/assistencia', label: 'Assistência', icon: '🛠️' },
    { href: '/admin/configuracoes', label: 'Configurações', icon: '⚙️' },
  ];

  return (
    <div className="flex min-h-screen bg-bg-dark">
      {/* Sidebar */}
      <aside className="hidden w-64 border-r border-border-dark bg-bg-card sm:block">
        <div className="p-6">
          <h2 className="font-space-grotesk text-xl font-700 text-text-primary">CM Smart Admin</h2>
        </div>

        <nav className="space-y-1 px-4">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 rounded-lg px-4 py-2.5 font-inter text-text-secondary transition hover:bg-bg-dark hover:text-text-primary"
            >
              <span>{item.icon}</span>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="absolute bottom-0 left-0 w-64 border-t border-border-dark p-4">
          <button
            onClick={handleLogout}
            className="w-full rounded-lg border border-border-dark px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark"
          >
            Sair
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <div className="flex w-full flex-col sm:hidden">
        <header className="border-b border-border-dark bg-bg-card p-4">
          <div className="flex items-center justify-between">
            <h2 className="font-space-grotesk text-lg font-700 text-text-primary">CM Smart</h2>
            <button
              onClick={() => setShowMobileMenu(!showMobileMenu)}
              className="font-inter text-2xl text-text-primary"
            >
              ☰
            </button>
          </div>

          {showMobileMenu && (
            <nav className="mt-4 space-y-2">
              {navItems.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-4 py-2.5 font-inter text-text-secondary transition hover:bg-bg-dark hover:text-text-primary"
                  onClick={() => setShowMobileMenu(false)}
                >
                  <span>{item.icon}</span>
                  {item.label}
                </Link>
              ))}
              <button
                onClick={handleLogout}
                className="w-full rounded-lg border border-border-dark px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark mt-4"
              >
                Sair
              </button>
            </nav>
          )}
        </header>

        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>

      {/* Main Content */}
      <main className="hidden flex-1 overflow-y-auto sm:block">{children}</main>
    </div>
  );
}
