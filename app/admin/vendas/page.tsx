'use client';

import { useEffect, useState } from 'react';

interface Sale {
  id: number;
  order_id: number;
  cliente_id: number;
  cpf_cliente: string;
  valor_total: number;
  forma_pagamento: string;
  status: string;
  tipo_entrega: string;
  criado_em: string;
  produtos: any[];
}

export default function AdminSalesPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    payment_method: '',
    status: '',
    start_date: '',
    end_date: '',
  });

  useEffect(() => {
    fetchSales();
  }, [filters]);

  const fetchSales = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.payment_method) params.append('payment_method', filters.payment_method);
      if (filters.status) params.append('status', filters.status);
      if (filters.start_date) params.append('start_date', filters.start_date);
      if (filters.end_date) params.append('end_date', filters.end_date);

      const res = await fetch(`/api/admin/vendas?${params.toString()}`);
      if (!res.ok) throw new Error('Erro ao carregar vendas');
      const data = await res.json();
      setSales(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-text-secondary">Carregando...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-space-grotesk text-3xl font-700 text-text-primary">Histórico de Vendas</h1>
        <p className="mt-2 font-inter text-text-secondary">Consultar registros de vendas (apenas leitura)</p>
      </div>

      {error && (
        <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
          {error}
        </div>
      )}

      {/* Filtros */}
      <div className="grid gap-3 rounded-lg border border-border-dark bg-bg-card p-4 sm:grid-cols-4">
        <select
          value={filters.payment_method}
          onChange={(e) => setFilters({ ...filters, payment_method: e.target.value })}
          className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 font-inter text-sm text-text-primary focus:border-accent-red focus:outline-none"
        >
          <option value="">Todas as formas</option>
          <option value="pix">Pix</option>
          <option value="cartao">Cartão</option>
          <option value="boleto">Boleto</option>
        </select>

        <select
          value={filters.status}
          onChange={(e) => setFilters({ ...filters, status: e.target.value })}
          className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 font-inter text-sm text-text-primary focus:border-accent-red focus:outline-none"
        >
          <option value="">Todos os status</option>
          <option value="pago">Pago</option>
          <option value="pendente">Pendente</option>
          <option value="cancelado">Cancelado</option>
        </select>

        <input
          type="date"
          value={filters.start_date}
          onChange={(e) => setFilters({ ...filters, start_date: e.target.value })}
          className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 font-inter text-sm text-text-primary focus:border-accent-red focus:outline-none"
        />

        <input
          type="date"
          value={filters.end_date}
          onChange={(e) => setFilters({ ...filters, end_date: e.target.value })}
          className="rounded-lg border border-border-dark bg-bg-dark px-3 py-2 font-inter text-sm text-text-primary focus:border-accent-red focus:outline-none"
        />
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto rounded-lg border border-border-dark">
        <table className="w-full font-inter text-sm">
          <thead>
            <tr className="border-b border-border-dark bg-bg-dark">
              <th className="px-4 py-3 text-left font-600 text-text-primary">ID</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">CPF</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">Valor</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">Forma</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">Status</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">Entrega</th>
              <th className="px-4 py-3 text-left font-600 text-text-primary">Data</th>
            </tr>
          </thead>
          <tbody>
            {sales.map((sale) => (
              <tr key={sale.id} className="border-b border-border-dark hover:bg-bg-dark/50">
                <td className="px-4 py-3 font-jetbrains-mono text-text-tertiary">#{sale.order_id}</td>
                <td className="px-4 py-3 font-jetbrains-mono">{sale.cpf_cliente || 'N/A'}</td>
                <td className="px-4 py-3 font-600 text-accent-red">
                  R$ {(sale.valor_total / 100).toFixed(2)}
                </td>
                <td className="px-4 py-3">
                  <span className="rounded-full bg-border-dark px-2 py-1 text-xs uppercase">
                    {sale.forma_pagamento}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span
                    className={`rounded-full px-2 py-1 text-xs uppercase ${
                      sale.status === 'pago'
                        ? 'bg-green-500/20 text-green-400'
                        : sale.status === 'pendente'
                        ? 'bg-yellow-500/20 text-yellow-400'
                        : 'bg-red-500/20 text-red-400'
                    }`}
                  >
                    {sale.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs uppercase text-text-secondary">
                  {sale.tipo_entrega}
                </td>
                <td className="px-4 py-3 text-xs text-text-tertiary">
                  {new Date(sale.criado_em).toLocaleDateString('pt-BR')}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {sales.length === 0 && (
        <p className="text-center font-inter text-text-secondary">Nenhuma venda encontrada</p>
      )}
    </div>
  );
}
