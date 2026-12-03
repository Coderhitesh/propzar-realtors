'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Loader2, Lock } from 'lucide-react';
import { useAuth } from '@/components/admin/AuthProvider';
import HeroArt from '@/components/site/HeroArt';

export default function LoginPage() {
  const { login } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      const next = new URLSearchParams(window.location.search).get('next');
      router.replace(next && next.startsWith('/admin') && next !== '/admin/login' ? next : '/admin');
    } catch (err) {
      setError(err.message || 'Unable to sign in');
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:block">
        <HeroArt />
        <div className="relative flex h-full flex-col justify-between p-12 text-white">
          <p className="font-display text-2xl tracking-[0.08em]">PROPZAR <span className="text-sm tracking-[0.4em] text-wine-100">REALTORS</span></p>
          <div>
            <p className="eyebrow eyebrow-light">Admin console</p>
            <p className="mt-4 max-w-md font-display text-4xl font-bold leading-tight">Manage listings, enquiries and content in one place.</p>
          </div>
        </div>
      </div>
      <div className="flex items-center justify-center bg-ivory px-6 py-16">
        <form onSubmit={submit} className="w-full max-w-sm" noValidate>
          <span className="flex h-12 w-12 items-center justify-center rounded-sm bg-wine-800 text-white"><Lock size={20} /></span>
          <h1 className="mt-6 font-display text-3xl font-bold text-ink-900">Sign in</h1>
          <p className="mt-1 text-sm text-ink-500">Authorised Propzar team members only.</p>

          <label className="field-label mt-8" htmlFor="email">Email</label>
          <input id="email" type="email" autoComplete="username" required className="field" value={email} onChange={(e) => setEmail(e.target.value)} />

          <label className="field-label mt-5" htmlFor="password">Password</label>
          <div className="relative">
            <input id="password" type={show ? 'text' : 'password'} autoComplete="current-password" required className="field pr-12" value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-ink-400" aria-label={show ? 'Hide password' : 'Show password'}>
              {show ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>

          {error && <p className="mt-4 rounded-sm bg-red-50 px-3 py-2 text-sm text-red-800" role="alert">{error}</p>}

          <button type="submit" disabled={loading || !email || !password} className="btn-primary mt-8 w-full">
            {loading && <Loader2 size={16} className="animate-spin" />} Sign in
          </button>
        </form>
      </div>
    </div>
  );
}
