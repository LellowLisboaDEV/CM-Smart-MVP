'use client';

import { useEffect, useState } from 'react';

const fetchJson = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, { ...options, cache: 'no-store' });
  const data = await res.json();

  if (!res.ok) {
    const message = typeof data === 'object' && data !== null && 'error' in data
      ? String((data as any).error ?? JSON.stringify(data))
      : `Request failed with status ${res.status}`;
    throw new Error(message);
  }

  return data;
};

export default function AssistenciaAdminPage() {
  const [problems, setProblems] = useState<any[]>([]);
  const [prices, setPrices] = useState<any[]>([]);
  const [slots, setSlots] = useState<any[]>([]);
  const [newProblemName, setNewProblemName] = useState('');
  const [selectedTab, setSelectedTab] = useState<'problemas' | 'precos' | 'horarios'>('problemas');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const loadData = async () => {
    setError(null);
    setLoading(true);
    try {
      const [problemsData, pricesData, slotsData] = await Promise.all([
        fetchJson('/api/admin/repair/problems'),
        fetchJson('/api/admin/repair/prices'),
        fetchJson('/api/admin/repair/slots'),
      ]);

      setProblems(Array.isArray(problemsData) ? problemsData : []);
      setPrices(Array.isArray(pricesData) ? pricesData : []);
      setSlots(Array.isArray(slotsData) ? slotsData : []);
    } catch (err: any) {
      console.error('Failed to load admin assistance data:', err);
      setError(err.message ?? 'Erro ao carregar dados de assistência');
      setProblems([]);
      setPrices([]);
      setSlots([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const createProblem = async () => {
    if (!newProblemName.trim()) return;
    try {
      await fetchJson('/api/admin/repair/problems', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProblemName.trim() }),
      });
      setNewProblemName('');
      await loadData();
    } catch (err: any) {
      console.error('Failed to create repair problem:', err);
      setError(err.message ?? 'Erro ao adicionar problema');
    }
  };

  const toggleProblem = async (id: number, active: boolean) => {
    try {
      await fetchJson(`/api/admin/repair/problems/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ active: !active }),
      });
      await loadData();
    } catch (err: any) {
      console.error('Failed to update repair problem:', err);
      setError(err.message ?? 'Erro ao atualizar problema');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">Assistência técnica</h1>
          <p className="text-sm text-slate-400">Gerencie problemas, preços e horários de atendimento.</p>
        </div>
      </div>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        {error ? (
          <div className="rounded-md border border-red-600 bg-red-950/50 p-4 text-sm text-red-300">
            {loading ? 'Carregando...' : `Erro: ${error}`}
          </div>
        ) : null}

        <div className="flex gap-2">
          {['problemas', 'precos', 'horarios'].map((tab) => (
            <button
              key={tab}
              onClick={() => setSelectedTab(tab as typeof selectedTab)}
              className={`rounded-md px-4 py-2 text-sm font-medium transition ${
                selectedTab === tab ? 'bg-slate-800 text-white' : 'bg-slate-900 text-slate-400 hover:bg-slate-800'
              }`}
            >
              {tab === 'problemas' ? 'Problemas' : tab === 'precos' ? 'Preços' : 'Horários'}
            </button>
          ))}
        </div>
      </div>

      {selectedTab === 'problemas' && (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-xl font-semibold">Problemas de conserto</h2>
              <p className="text-sm text-slate-400">Adicione e ative/desative tipos de problema para orçamento.</p>
            </div>
            <div className="flex flex-col gap-2 sm:flex-row">
              <input
                value={newProblemName}
                onChange={(event) => setNewProblemName(event.target.value)}
                placeholder="Novo problema"
                className="w-full rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-sm text-white outline-none focus:border-cyan-500"
              />
              <button onClick={createProblem} className="rounded-lg bg-cyan-600 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-500">
                Adicionar
              </button>
            </div>
          </div>

          <div className="grid gap-3">
            {problems.map((problem) => (
              <div key={problem.id} className="flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div>
                  <p className="font-medium">{problem.name}</p>
                  <p className="text-sm text-slate-400">{problem.active ? 'Ativo' : 'Desativado'}</p>
                </div>
                <button
                  onClick={() => toggleProblem(problem.id, problem.active)}
                  className="rounded-lg bg-slate-800 px-3 py-2 text-sm text-white hover:bg-slate-700"
                >
                  {problem.active ? 'Desativar' : 'Ativar'}
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedTab === 'precos' && (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <h2 className="text-xl font-semibold">Tabelas de preço</h2>
          <div className="grid gap-3">
            {prices.map((item) => (
              <div key={item.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <p className="text-sm text-slate-400">Modelo</p>
                <p className="font-medium">{item.aparelho_modelo}</p>
                <p className="text-sm text-slate-400">Problema</p>
                <p className="font-medium">{item.problemas_conserto?.name ?? 'N/A'}</p>
                <p className="text-sm text-slate-400">Preço</p>
                <p className="font-medium">R$ {item.preco_min} - R$ {item.preco_max}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {selectedTab === 'horarios' && (
        <section className="space-y-4 rounded-xl border border-slate-800 bg-slate-950 p-4">
          <h2 className="text-xl font-semibold">Horários disponíveis</h2>
          <div className="grid gap-3">
            {slots.map((rule) => (
              <div key={rule.id} className="rounded-xl border border-slate-800 bg-slate-900 p-4">
                <div className="flex flex-wrap items-center gap-4">
                  <div>
                    <p className="text-sm text-slate-400">Dia</p>
                    <p className="font-medium">{['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'][rule.day_of_week] ?? 'Desconhecido'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Intervalo</p>
                    <p className="font-medium">{rule.start_time} - {rule.end_time}</p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-400">Duração</p>
                    <p className="font-medium">{rule.slot_duration_minutes} min</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
