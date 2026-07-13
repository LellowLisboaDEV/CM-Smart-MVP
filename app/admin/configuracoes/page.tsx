'use client';

import { useEffect, useState } from 'react';

interface StoreConfig {
  id: number;
  whatsapp_number: string;
  store_address: string;
  updated_at: string;
}

export default function AdminConfigPage() {
  const [config, setConfig] = useState<StoreConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [formData, setFormData] = useState({
    whatsapp_number: '',
    store_address: '',
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const res = await fetch('/api/admin/config');
      if (!res.ok) throw new Error('Erro ao carregar configurações');
      const data = await res.json();
      setConfig(data);
      if (data) {
        setFormData({
          whatsapp_number: data.whatsapp_number,
          store_address: data.store_address,
        });
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      const res = await fetch('/api/admin/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Erro ao salvar configurações');
      const data = await res.json();
      setConfig(data);
      setSuccess('Configurações salvas com sucesso!');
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
        <h1 className="font-space-grotesk text-3xl font-700 text-text-primary">Configurações</h1>
        <p className="mt-2 font-inter text-text-secondary">Gerenciar dados da loja</p>
      </div>

      {error && (
        <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
          {error}
        </div>
      )}

      {success && (
        <div className="rounded-lg bg-green-500/10 px-4 py-3 font-inter text-sm text-green-400">
          {success}
        </div>
      )}

      <form onSubmit={handleSubmit} className="max-w-2xl space-y-6 rounded-lg border border-border-dark bg-bg-card p-6">
        <div>
          <label className="block font-inter font-600 text-text-primary mb-2">
            Número WhatsApp
          </label>
          <p className="mb-3 font-inter text-sm text-text-secondary">
            Digite com código do país e sem caracteres especiais. Ex: 5511999999999
          </p>
          <input
            type="tel"
            value={formData.whatsapp_number}
            onChange={(e) => setFormData({ ...formData, whatsapp_number: e.target.value })}
            className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
            placeholder="5511999999999"
            required
          />
        </div>

        <div>
          <label className="block font-inter font-600 text-text-primary mb-2">
            Endereço da Loja
          </label>
          <textarea
            value={formData.store_address}
            onChange={(e) => setFormData({ ...formData, store_address: e.target.value })}
            className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
            placeholder="Rua Example, 123 - Prudentópolis, PR"
            required
            rows={3}
          />
        </div>

        <div className="flex gap-3">
          <button
            type="submit"
            className="rounded-lg bg-accent-red px-6 py-2.5 font-inter font-600 text-text-primary transition hover:bg-accent-red/90"
          >
            Salvar Configurações
          </button>
        </div>
      </form>

      {config && (
        <div className="max-w-2xl rounded-lg border border-border-dark bg-bg-card p-6">
          <h2 className="font-inter font-600 text-text-primary mb-4">Última atualização</h2>
          <p className="font-jetbrains-mono text-sm text-text-secondary">
            {new Date(config.updated_at).toLocaleString('pt-BR')}
          </p>
        </div>
      )}
    </div>
  );
}
