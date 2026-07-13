'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { Eye, EyeOff } from 'lucide-react';

export default function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [totpCode, setTotpCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<'password' | '2fa' | 'setup-2fa'>('password');
  const [qrCode, setQrCode] = useState<string>('');
  const [secret, setSecret] = useState<string>('');
  const router = useRouter();

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setShowPassword(false);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Erro ao fazer login');
        return;
      }

      if (data.requiresSetup) {
        setQrCode(data.qrCode);
        setSecret(data.secret);
        setStep('setup-2fa');
      } else {
        setStep('2fa');
      }
    } catch (err: any) {
      setError(err.message || 'Erro ao processar');
    } finally {
      setLoading(false);
    }
  };

  const handleTotpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/admin/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: totpCode }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'Codigo invalido');
        return;
      }

      router.push('/admin/dashboard');
    } catch (err: any) {
      setError(err.message || 'Erro ao processar');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="flex min-h-screen items-center justify-center bg-bg-dark p-4">
      <div className="w-full max-w-md rounded-2xl border border-border-dark bg-bg-card p-8">
        <h1 className="mb-6 text-center font-space-grotesk text-2xl font-700 text-text-primary">
          Painel Admin
        </h1>

        {step === 'password' && (
          <form onSubmit={handlePasswordSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 font-inter text-text-primary placeholder-text-tertiary focus:border-accent-red focus:outline-none"
                placeholder="admin@example.com"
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
              className="w-full rounded-lg bg-accent-red px-4 py-2.5 font-space-grotesk font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
            >
              {loading ? 'Processando...' : 'Continuar'}
            </button>
          </form>
        )}

        {step === 'setup-2fa' && (
          <form onSubmit={handleTotpSubmit} className="space-y-4">
            <div className="text-center">
              <p className="mb-4 font-inter text-sm text-text-secondary">
                Primeira vez? Configure 2FA com o codigo QR:
              </p>
              {qrCode && (
                <div className="mb-4 flex justify-center">
                  <Image
                    src={qrCode}
                    alt="QR Code 2FA"
                    width={200}
                    height={200}
                    className="rounded-lg border border-border-dark"
                  />
                </div>
              )}
              {secret && (
                <p className="mb-4 break-all rounded-lg bg-bg-dark p-3 font-jetbrains-mono text-xs text-text-tertiary">
                  Manual: {secret}
                </p>
              )}
            </div>

            <div>
              <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
                Codigo 2FA
              </label>
              <input
                type="text"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                placeholder="000000"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-center font-jetbrains-mono text-xl text-text-primary focus:border-accent-red focus:outline-none"
                required
              />
            </div>

            {error && (
              <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || totpCode.length !== 6}
              className="w-full rounded-lg bg-accent-red px-4 py-2.5 font-space-grotesk font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Configurar 2FA'}
            </button>
          </form>
        )}

        {step === '2fa' && (
          <form onSubmit={handleTotpSubmit} className="space-y-4">
            <div className="text-center">
              <p className="mb-4 font-inter text-sm text-text-secondary">
                Digite o codigo do seu autenticador:
              </p>
            </div>

            <div>
              <label className="mb-2 block font-inter text-sm font-medium text-text-secondary">
                Codigo 2FA
              </label>
              <input
                type="text"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                maxLength={6}
                placeholder="000000"
                className="w-full rounded-lg border border-border-dark bg-bg-dark px-4 py-2.5 text-center font-jetbrains-mono text-xl text-text-primary focus:border-accent-red focus:outline-none"
                required
              />
            </div>

            {error && (
              <div className="rounded-lg bg-accent-red/10 px-4 py-3 font-inter text-sm text-accent-red">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading || totpCode.length !== 6}
              className="w-full rounded-lg bg-accent-red px-4 py-2.5 font-space-grotesk font-600 text-text-primary transition hover:bg-accent-red/90 disabled:opacity-50"
            >
              {loading ? 'Verificando...' : 'Entrar'}
            </button>
          </form>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="font-inter text-sm text-text-tertiary transition hover:text-accent-red">
            Voltar para a loja
          </Link>
        </div>
      </div>
    </main>
  );
}
