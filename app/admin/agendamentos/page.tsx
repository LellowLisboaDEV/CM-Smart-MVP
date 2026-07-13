'use client';

import { useEffect, useState } from 'react';

interface Appointment {
  id: number;
  cliente_nome: string;
  cliente_telefone: string;
  aparelho: string;
  problema: string;
  orcamento_valor: number;
  data_horario: string;
  status: string;
  data_conclusao?: string;
}

export default function AdminAppointmentsPage() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [statusFilter, setStatusFilter] = useState('agendado');

  useEffect(() => {
    fetchAppointments();
  }, [statusFilter]);

  const fetchAppointments = async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter) params.append('status', statusFilter);

      const res = await fetch(`/api/admin/agendamentos?${params.toString()}`);
      if (!res.ok) throw new Error('Erro ao carregar agendamentos');
      const data = await res.json();
      setAppointments(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleComplete = async (id: number) => {
    try {
      const res = await fetch(`/api/admin/agendamentos/${id}/complete`, {
        method: 'POST',
      });

      if (!res.ok) throw new Error('Erro ao concluir agendamento');
      fetchAppointments();
    } catch (err: any) {
      setError(err.message);
    }
  };

  if (loading) {
    return <div className="p-6 text-center text-text-secondary">Carregando...</div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div>
        <h1 className="font-space-grotesk text-3xl font-700 text-text-primary">Agendamentos</h1>
        <p className="mt-2 font-inter text-text-secondary">Gerenciar agendamentos de conserto</p>
      </div>

      {error && (
        <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
          {error}
        </div>
      )}

      {/* Filtro de Status */}
      <div className="flex gap-2">
        {['agendado', 'concluído', 'cancelado'].map((status) => (
          <button
            key={status}
            onClick={() => setStatusFilter(status)}
            className={`rounded-lg px-4 py-2 font-inter font-600 transition ${
              statusFilter === status
                ? 'bg-accent-red text-text-primary'
                : 'border border-border-dark text-text-primary hover:bg-bg-dark'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Listagem */}
      <div className="space-y-3">
        {appointments.map((apt) => (
          <div key={apt.id} className="rounded-lg border border-border-dark bg-bg-card p-4">
            <div className="flex items-start justify-between gap-4 sm:items-center">
              <div className="flex-1">
                <p className="font-inter font-600 text-text-primary">{apt.cliente_nome}</p>
                <p className="font-jetbrains-mono text-sm text-text-secondary">{apt.cliente_telefone}</p>
                <p className="mt-2 font-inter text-text-primary">
                  {apt.aparelho} • <span className="text-text-secondary">{apt.problema}</span>
                </p>
                <div className="mt-2 flex gap-4 text-sm">
                  <span className="font-inter text-text-secondary">
                    Orçamento: <span className="font-600 text-accent-red">R$ {(apt.orcamento_valor / 100).toFixed(2)}</span>
                  </span>
                  <span className="font-jetbrains-mono text-text-tertiary">
                    {new Date(apt.data_horario).toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
              {apt.status === 'agendado' && (
                <button
                  onClick={() => handleComplete(apt.id)}
                  className="rounded-lg bg-accent-red px-4 py-2.5 font-inter font-600 text-text-primary transition hover:bg-accent-red/90"
                >
                  Concluir
                </button>
              )}
              {apt.status === 'concluído' && (
                <div className="text-right">
                  <p className="font-inter text-sm font-600 text-green-400">Concluído</p>
                  <p className="font-jetbrains-mono text-xs text-text-tertiary">
                    {apt.data_conclusao ? new Date(apt.data_conclusao).toLocaleDateString('pt-BR') : ''}
                  </p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {appointments.length === 0 && (
        <p className="text-center font-inter text-text-secondary">Nenhum agendamento encontrado</p>
      )}
    </div>
  );
}
