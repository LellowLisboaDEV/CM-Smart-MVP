'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Eye, EyeOff } from 'lucide-react';

export default function ClientLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowPassword(false);
    setLoading(true);

    try {
      const endpoint = isSignUp
        ? '/api/auth/client/register'
        : '/api/auth/client/login';

      const body = isSignUp
        ? { email, password, name, phone }
        : { email, password };

      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const data = await res.json();
        setError(data.error || 'Erro ao processar');
        return;
      }

      router.push('/cliente/conta');
    } catch (err: any) {
      setError(err.message || 'Erro ao processar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <div className="mx-auto w-full max-w-[420px] rounded-[16px] border border-border-dark bg-bg-card p-10">
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center gap-2">
            <span className="font-space-grotesk text-lg font-700">CM Smart</span>
            <span className="inline-block h-2 w-2 rounded-full bg-accent-red" />
          </div>
        </div>

        <h1 className="mb-6 text-center font-space-grotesk text-[22px] font-600 text-text-primary">
          Entrar na sua conta
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <>
              <div>
                <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
                  Nome
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
                  placeholder="Seu nome"
                  required
                />
              </div>

              <div>
                <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
                  Telefone
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
                  placeholder="(11) 99999-9999"
                />
              </div>
            </>
          )}

          <div>
            <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
              placeholder="seu@email.com"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
              Senha
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 pr-12 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
                placeholder="********"
                required
                minLength={6}
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-text-secondary transition hover:text-accent-red focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-red focus-visible:ring-offset-2 focus-visible:ring-offset-bg-dark"
              >
                {showPassword ? (
                  <EyeOff aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                ) : (
                  <Eye aria-hidden="true" className="h-5 w-5" strokeWidth={1.8} />
                )}
              </button>
            </div>
          </div>

          {error && (
            <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-accent-red px-4 py-3 font-space-grotesk font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
          >
            {loading ? 'Processando...' : isSignUp ? 'Criar Conta' : 'Entrar'}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
              setShowPassword(false);
            }}
            className="font-inter text-sm text-[#8A8A93] transition hover:text-accent-red"
          >
            {isSignUp ? 'Ja tem conta? Fazer login' : 'Nao tem conta? Criar agora'}
          </button>
        </div>

        <div className="mt-6 text-center">
          <Link href="/" className="font-inter text-sm text-[#8A8A93] transition hover:text-accent-red">
            Voltar para a loja
          </Link>
        </div>
      </div>
    </main>
  );
}
