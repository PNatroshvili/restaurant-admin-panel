'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { authApi } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await authApi.login(identifier, password);
      const token = data.tokens?.access_token;
      const role = data.user?.role;
      if (role !== 'admin') { setError('წვდომა მხოლოდ ადმინისტრატორებისთვის'); return; }
      localStorage.setItem('admin_token', token);
      localStorage.setItem('admin_user', JSON.stringify(data.user));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err?.response?.data?.message || 'შეცდომა, სცადეთ ხელახლა');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 rounded-2xl bg-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/30">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 11l19-9-9 19-2-8-8-2z" />
            </svg>
          </div>
          <h1 className="text-2xl font-black text-text">Admin Panel</h1>
          <p className="text-secondary text-sm mt-1">Restaurant Management System</p>
        </div>

        {/* Card */}
        <form onSubmit={submit} className="bg-surface border border-border rounded-2xl p-8 shadow-2xl">
          <h2 className="text-lg font-bold text-text mb-6">შესვლა</h2>

          {error && (
            <div className="bg-error/10 border border-error/30 rounded-xl p-3 mb-5 text-error text-sm font-medium">
              {error}
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-2">
                Email / ტელეფონი
              </label>
              <input
                type="text"
                value={identifier}
                onChange={e => setIdentifier(e.target.value)}
                required
                placeholder="admin@example.com"
                className="w-full bg-elevated border border-border rounded-xl px-4 py-3 text-text placeholder-muted text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
            <div>
              <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-2">
                პაროლი
              </label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                required
                placeholder="••••••••"
                className="w-full bg-elevated border border-border rounded-xl px-4 py-3 text-text placeholder-muted text-sm focus:outline-none focus:border-primary transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-bold py-3 rounded-xl transition-all text-sm"
          >
            {loading ? 'შესვლა...' : 'შესვლა'}
          </button>
        </form>
      </div>
    </div>
  );
}
