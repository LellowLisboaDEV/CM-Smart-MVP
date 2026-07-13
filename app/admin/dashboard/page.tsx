'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface DashboardData {
  overview: {
    total_sales: number;
    total_revenue: number;
    pending_sales: number;
  };
  appointments: any[];
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('/api/admin/dashboard');
        if (!res.ok) throw new Error('Erro ao carregar dashboard');
        const result = await res.json();
        setData(result);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="p-6 text-center text-text-secondary">Carregando...</div>
    );
  }

  if (error) {
    return (
      <div className="p-6 text-center text-accent-red">{error}</div>
    );
  }

  return (
    <div className="space-y-8 p-6">
      <div>
        <h1 className="font-space-grotesk text-3xl font-700 text-text-primary">Dashboard</h1>
        <p className="mt-2 font-inter text-text-secondary">Resumo rápido das atividades da loja</p>
      </div>

      {/* Cards de Resumo */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-lg border border-border-dark bg-bg-card p-6">
          <p className="font-jetbrains-mono text-sm text-text-secondary">Vendas (Mês)</p>
          <p className="mt-2 font-space-grotesk text-3xl font-700 text-text-primary">
            {data?.overview.total_sales || 0}
          </p>
        </div>

        <div className="rounded-lg border border-border-dark bg-bg-card p-6">
          <p className="font-jetbrains-mono text-sm text-text-secondary">Receita (Mês)</p>
          <p className="mt-2 font-space-grotesk text-2xl font-700 text-accent-red">
            R$ {((data?.overview.total_revenue || 0) / 100).toFixed(2)}
          </p>
        </div>

        <div className="rounded-lg border border-border-dark bg-bg-card p-6">
          <p className="font-jetbrains-mono text-sm text-text-secondary">Pendentes</p>
          <p className="mt-2 font-space-grotesk text-3xl font-700 text-text-secondary">
            {data?.overview.pending_sales || 0}
          </p>
        </div>
      </div>

      {/* Próximos Agendamentos */}
      <div className="rounded-lg border border-border-dark bg-bg-card p-6">
        <h2 className="font-space-grotesk text-xl font-700 text-text-primary">Próximos Agendamentos</h2>
        
        {data?.appointments && data.appointments.length > 0 ? (
          <div className="mt-4 space-y-3">
            {data.appointments.map((apt: any) => (
              <div key={apt.id} className="flex items-between justify-between border-b border-border-dark pb-3 last:border-0">
                <div>
                  <p className="font-inter font-600 text-text-primary">{apt.cliente_nome}</p>
                  <p className="font-inter text-sm text-text-secondary">{apt.aparelho} - {apt.problema}</p>
                  <p className="font-jetbrains-mono text-xs text-text-tertiary">
                    {new Date(apt.data_horario).toLocaleString('pt-BR')}
                  </p>
                </div>
                <Link
                  href={`/admin/agendamentos?id=${apt.id}`}
                  className="rounded bg-accent-red px-3 py-1.5 font-inter text-sm font-600 text-text-primary transition hover:bg-accent-red/90"
                >
                  Ver
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 font-inter text-text-secondary">Nenhum agendamento próximo</p>
        )}
      </div>

      {/* Links Rápidos */}
      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/produtos"
          className="rounded-lg border border-border-dark bg-bg-card px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark"
        >
          Gerenciar Produtos
        </Link>
        <Link
          href="/admin/vendas"
          className="rounded-lg border border-border-dark bg-bg-card px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark"
        >
          Histórico de Vendas
        </Link>
        <Link
          href="/admin/agendamentos"
          className="rounded-lg border border-border-dark bg-bg-card px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark"
        >
          Agendamentos
        </Link>
        <Link
          href="/admin/configuracoes"
          className="rounded-lg border border-border-dark bg-bg-card px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-bg-dark"
        >
          Configurações
        </Link>
      </div>
    </div>
  );
}
