'use client';

import { useEffect, useMemo, useState } from 'react';

interface RepairProblem {
  id: number;
  name: string;
}

interface AvailableSlot {
  start: string;
  end: string;
}

interface Estimate {
  preco_min: number;
  preco_max: number;
  problemas: string[];
}

const steps = [
  { id: 1, label: 'Dados do aparelho' },
  { id: 2, label: 'Orçamento' },
  { id: 3, label: 'Agendamento' },
];

const fetchJson = async (url: string, options?: RequestInit) => {
  const res = await fetch(url, { ...options, cache: 'no-store' });
  if (!res.ok) {
    const error = await res.json().catch(() => ({ error: 'Erro interno' }));
    throw new Error(error.error || 'Erro ao buscar dados');
  }
  return res.json();
};

const formatCurrency = (value: number) =>
  new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);

const formatSlot = (slot: string) =>
  new Intl.DateTimeFormat('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(slot));

export default function SupportPage() {
  const [models, setModels] = useState<string[]>([]);
  const [problems, setProblems] = useState<RepairProblem[]>([]);
  const [selectedModel, setSelectedModel] = useState('');
  const [selectedProblems, setSelectedProblems] = useState<number[]>([]);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState<AvailableSlot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [description, setDescription] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentStep, setCurrentStep] = useState(1);

  const isStepOneValid = Boolean(selectedModel && selectedProblems.length > 0 && phone && email);
  const canBook = Boolean(estimate && selectedSlot && phone && email);

  const selectedProblemLabels = useMemo(
    () => problems.filter((item) => selectedProblems.includes(item.id)).map((item) => item.name),
    [problems, selectedProblems]
  );

  const loadOptions = async () => {
    try {
      const [modelsData, problemsData] = await Promise.all([
        fetchJson('/api/repair/models'),
        fetchJson('/api/repair/problems'),
      ]);
      setModels(modelsData);
      setProblems(problemsData);
    } catch (error: any) {
      setErrorMessage(error.message);
    }
  };

  useEffect(() => {
    loadOptions();
  }, []);

  useEffect(() => {
    if (selectedDate) {
      fetchJson(`/api/repair/slots?date=${selectedDate}`)
        .then((data) => {
          setSlots(data);
          setSelectedSlot('');
        })
        .catch((error: any) => {
          setErrorMessage(error.message);
          setSlots([]);
        });
    }
  }, [selectedDate]);

  const handleEstimate = async () => {
    if (!isStepOneValid) return;
    setIsLoading(true);
    setErrorMessage('');

    try {
      const data = await fetchJson('/api/repair/estimate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: selectedModel, problemaIds: selectedProblems }),
      });
      setEstimate(data);
      return data;
    } catch (error: any) {
      setErrorMessage(error.message);
      setEstimate(null);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const handleStepOneNext = async () => {
    const data = await handleEstimate();
    if (data) {
      setCurrentStep(2);
    }
  };

  const handleBooking = async () => {
    if (!canBook || !estimate) return;
    setIsLoading(true);
    setErrorMessage('');
    setStatusMessage('');

    try {
      await fetchJson('/api/repair/book', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: selectedModel,
          problemaIds: selectedProblems,
          phone,
          email,
          description,
          dateTime: selectedSlot,
          estimatedMin: estimate.preco_min,
          estimatedMax: estimate.preco_max,
        }),
      });
      setStatusMessage('Agendamento realizado! Em breve entraremos em contato para confirmar o seu conserto.');
      setSelectedProblems([]);
      setEstimate(null);
      setSelectedDate('');
      setSlots([]);
      setSelectedSlot('');
      setPhone('');
      setEmail('');
      setDescription('');
      setCurrentStep(1);
    } catch (error: any) {
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <section className="mx-auto w-full max-w-[560px] px-5 py-8 sm:px-6 md:max-w-[680px] md:px-8 md:py-10">
      <div className="space-y-3 text-center sm:text-left">
        <p className="font-jetbrains-mono text-[11px] font-semibold uppercase tracking-[0.24em] text-text-secondary">
          Assistência Técnica
        </p>
        <h1 className="font-space-grotesk text-3xl font-600 text-text-primary sm:text-4xl">
          Conserto de celular
        </h1>
        <p className="text-[15px] leading-7 text-text-secondary sm:text-[16px]">
          Use a ferramenta para estimar seu conserto e agendar um horário disponível na loja.
        </p>
      </div>

      <div className="mt-6 flex flex-col gap-3 rounded-[14px] border border-border-dark bg-bg-card p-4 sm:flex-row sm:items-center sm:justify-between">
        {steps.map((step, index) => {
          const completed = currentStep > step.id;
          const active = currentStep === step.id;
          return (
            <div key={step.id} className="flex flex-1 items-center gap-3">
              <div className={`flex h-8 w-8 items-center justify-center rounded-full border text-sm font-semibold ${
                active ? 'border-accent-red bg-accent-red text-text-primary' : completed ? 'border-accent-red/70 bg-accent-red/10 text-accent-red' : 'border-border-dark bg-bg-dark text-text-secondary'
              }`}>
                {step.id}
              </div>
              <div className="min-w-0">
                <p className="font-jetbrains-mono text-[10px] uppercase tracking-[0.16em] text-text-secondary">
                  Passo {step.id}
                </p>
                <p className={`text-sm font-medium ${active ? 'text-text-primary' : 'text-text-secondary'}`}>{step.label}</p>
              </div>
              {index < steps.length - 1 && (
                <div className={`ml-auto hidden h-px flex-1 sm:block ${completed ? 'bg-accent-red' : 'bg-border-dark'}`} />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-6 rounded-[14px] border border-border-dark bg-bg-card p-5 shadow-[0_24px_80px_rgba(0,0,0,0.28)] sm:p-7">
        {currentStep === 1 && (
          <div key="step-1" className="step-card-enter space-y-5">
            <div className="space-y-2">
              <h2 className="font-space-grotesk text-[20px] font-600 text-text-primary">Passo 1 · Dados do aparelho</h2>
              <p className="text-[14px] leading-6 text-text-secondary">
                Informe o modelo, os problemas relatados e seus dados de contato para iniciar o orçamento.
              </p>
            </div>

            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                    Modelo do aparelho
                  </span>
                  <div className="relative">
                    <select
                      value={selectedModel}
                      onChange={(event) => setSelectedModel(event.target.value)}
                      className="w-full appearance-none rounded-[10px] border border-border-dark bg-bg-dark px-4 py-[14px] pr-10 text-[15px] text-text-primary outline-none transition focus:border-accent-red focus:shadow-[0_0_0_3px_rgba(255,43,61,0.15)]"
                    >
                      <option value="">Selecione um modelo</option>
                      {models.map((model) => (
                        <option key={model} value={model}>
                          {model}
                        </option>
                      ))}
                    </select>
                    <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-text-secondary">▾</span>
                  </div>
                </label>

                <label className="space-y-2">
                  <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                    Telefone para contato
                  </span>
                  <input
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="(xx) xxxxx-xxxx"
                    className="w-full rounded-[10px] border border-border-dark bg-bg-dark px-4 py-[14px] text-[15px] text-text-primary placeholder:text-text-secondary outline-none transition focus:border-accent-red focus:shadow-[0_0_0_3px_rgba(255,43,61,0.15)]"
                  />
                </label>
              </div>

              <label className="space-y-2">
                <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                  Problemas relatados
                </span>
                <div className="grid gap-3 sm:grid-cols-2">
                  {problems.map((problem) => (
                    <button
                      key={problem.id}
                      type="button"
                      onClick={() => {
                        setSelectedProblems((prev) =>
                          prev.includes(problem.id)
                            ? prev.filter((id) => id !== problem.id)
                            : [...prev, problem.id]
                        );
                      }}
                      className={`rounded-[10px] border px-4 py-3 text-left text-[15px] transition ${
                        selectedProblems.includes(problem.id)
                          ? 'border-accent-red bg-accent-red/10 text-text-primary'
                          : 'border-border-dark bg-bg-dark text-text-secondary hover:border-accent-red/45'
                      }`}
                    >
                      {problem.name}
                    </button>
                  ))}
                </div>
              </label>

              <label className="space-y-2">
                <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                  E-mail para confirmação
                </span>
                <input
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="seu@email.com"
                  className="w-full rounded-[10px] border border-border-dark bg-bg-dark px-4 py-[14px] text-[15px] text-text-primary placeholder:text-text-secondary outline-none transition focus:border-accent-red focus:shadow-[0_0_0_3px_rgba(255,43,61,0.15)]"
                />
              </label>

              <label className="space-y-2">
                <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                  Observações adicionais
                </span>
                <textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  rows={4}
                  placeholder="Relate informações extras, como queda recente ou lente quebrada."
                  className="w-full rounded-[10px] border border-border-dark bg-bg-dark px-4 py-[14px] text-[15px] text-text-primary placeholder:text-text-secondary outline-none transition focus:border-accent-red focus:shadow-[0_0_0_3px_rgba(255,43,61,0.15)]"
                />
              </label>
            </div>

            <button
              onClick={handleStepOneNext}
              disabled={!isStepOneValid || isLoading}
              className="w-full rounded-[10px] bg-accent-red px-4 py-4 font-space-grotesk text-[15px] font-600 text-white transition duration-200 hover:-translate-y-[1px] hover:brightness-[0.88] disabled:cursor-not-allowed disabled:opacity-35"
            >
              {isLoading ? 'Calculando...' : 'Continuar para orçamento'}
            </button>

            {errorMessage && <p className="rounded-[10px] border border-accent-red/20 bg-accent-red/10 px-4 py-3 text-sm text-text-primary">{errorMessage}</p>}
          </div>
        )}

        {currentStep === 2 && (
          <div key="step-2" className="step-card-enter space-y-5">
            <div className="space-y-2">
              <h2 className="font-space-grotesk text-[20px] font-600 text-text-primary">Passo 2 · Orçamento estimado</h2>
              <p className="text-[14px] leading-6 text-text-secondary">
                O valor inicial é uma referência baseada no seu aparelho e no problema informado.
              </p>
            </div>

            <div className="space-y-4 rounded-[12px] border border-border-dark bg-bg-dark/70 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <div className="rounded-full border border-border-dark bg-bg-card px-4 py-2 text-sm font-medium text-text-primary">
                  {estimate ? formatCurrency(estimate.preco_min) : '—'}
                </div>
                <div className="rounded-full border border-border-dark bg-bg-card px-4 py-2 text-sm font-medium text-text-primary">
                  {estimate ? formatCurrency(estimate.preco_max) : '—'}
                </div>
              </div>
              <p className="text-[14px] leading-6 text-text-secondary">
                Problemas identificados: {selectedProblemLabels.length ? selectedProblemLabels.join(', ') : 'Nenhum problema selecionado'}
              </p>
            </div>

            <div className="rounded-[10px] border-l-[3px] border-accent-red bg-accent-red/10 p-4 text-[13px] leading-6 text-text-primary">
              <p className="font-medium">Valor estimado. O preço final será confirmado por um técnico após avaliação presencial do aparelho na loja.</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button
                onClick={() => handleEstimate().then((data) => data && setCurrentStep(2))}
                disabled={isLoading}
                className="flex-1 rounded-[10px] border border-border-dark bg-bg-dark px-4 py-3 text-sm font-medium text-text-primary transition hover:border-accent-red hover:text-accent-red"
              >
                {isLoading ? 'Calculando...' : 'Recalcular orçamento'}
              </button>
              <button
                onClick={() => setCurrentStep(3)}
                disabled={!estimate || isLoading}
                className="flex-1 rounded-[10px] bg-accent-red px-4 py-4 font-space-grotesk text-[15px] font-600 text-white transition duration-200 hover:-translate-y-[1px] hover:brightness-[0.88] disabled:cursor-not-allowed disabled:opacity-35"
              >
                Prosseguir para agendamento
              </button>
            </div>

            {errorMessage && <p className="rounded-[10px] border border-accent-red/20 bg-accent-red/10 px-4 py-3 text-sm text-text-primary">{errorMessage}</p>}
          </div>
        )}

        {currentStep === 3 && (
          <div key="step-3" className="step-card-enter space-y-5">
            <div className="space-y-2">
              <h2 className="font-space-grotesk text-[20px] font-600 text-text-primary">Passo 3 · Escolha o horário</h2>
              <p className="text-[14px] leading-6 text-text-secondary">
                Selecione um dia e um horário para levar o aparelho até a loja.
              </p>
            </div>

            <label className="space-y-2">
              <span className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                Data desejada
              </span>
              <input
                type="date"
                value={selectedDate}
                onChange={(event) => setSelectedDate(event.target.value)}
                className="w-full rounded-[10px] border border-border-dark bg-bg-dark px-4 py-[14px] text-[15px] text-text-primary outline-none transition focus:border-accent-red focus:shadow-[0_0_0_3px_rgba(255,43,61,0.15)]"
              />
            </label>

            <div className="space-y-3">
              <p className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                Horários disponíveis
              </p>
              <div className="grid gap-3">
                {slots.length === 0 ? (
                  <p className="rounded-[10px] border border-border-dark bg-bg-dark px-4 py-4 text-[14px] text-text-secondary">
                    Escolha uma data para ver os horários disponíveis.
                  </p>
                ) : (
                  slots.map((slot) => (
                    <button
                      key={slot.start}
                      type="button"
                      onClick={() => setSelectedSlot(slot.start)}
                      className={`w-full rounded-[10px] border px-4 py-3 text-left text-[15px] transition ${
                        selectedSlot === slot.start
                          ? 'border-accent-red bg-accent-red/10 text-text-primary'
                          : 'border-border-dark bg-bg-dark text-text-secondary hover:border-accent-red/45'
                      }`}
                    >
                      <span className="font-medium">{formatSlot(slot.start)}</span>
                      <span className="mt-1 block text-[13px] text-text-secondary">Até {formatSlot(slot.end)}</span>
                    </button>
                  ))
                )}
              </div>
            </div>

            <div className="rounded-[12px] border border-border-dark bg-bg-dark/70 p-4 space-y-3">
              <p className="font-jetbrains-mono text-[11px] uppercase tracking-[0.08em] text-text-secondary">
                Resumo
              </p>
              <div className="space-y-2 text-[14px] text-text-secondary">
                <p><span className="text-text-primary">Modelo:</span> {selectedModel || 'Não selecionado'}</p>
                <p><span className="text-text-primary">Problemas:</span> {selectedProblemLabels.length ? selectedProblemLabels.join(', ') : 'Nenhum problema selecionado'}</p>
                <p><span className="text-text-primary">Horário:</span> {selectedSlot ? formatSlot(selectedSlot) : 'Não selecionado'}</p>
              </div>
            </div>

            <button
              onClick={handleBooking}
              disabled={!canBook || isLoading}
              className="w-full rounded-[10px] bg-accent-red px-4 py-4 font-space-grotesk text-[15px] font-600 text-white transition duration-200 hover:-translate-y-[1px] hover:brightness-[0.88] disabled:cursor-not-allowed disabled:opacity-35"
            >
              {isLoading ? 'Enviando agendamento...' : 'Agendar conserto'}
            </button>

            {statusMessage && <p className="rounded-[10px] border border-emerald-500/20 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-300">{statusMessage}</p>}
            {errorMessage && <p className="rounded-[10px] border border-accent-red/20 bg-accent-red/10 px-4 py-3 text-sm text-text-primary">{errorMessage}</p>}
          </div>
        )}
      </div>
    </section>
  );
}
