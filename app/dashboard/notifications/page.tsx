'use client';

import { useState } from 'react';
import { notificationsApi } from '@/lib/api';
import PageHeader from '@/components/PageHeader';

export default function NotificationsPage() {
  const [form, setForm] = useState({ title: '', body: '' });
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ sent: number } | null>(null);
  const [error, setError] = useState('');

  const send = async () => {
    if (!form.title) return;
    setLoading(true); setResult(null); setError('');
    try {
      const { data } = await notificationsApi.sendAll(form.title, form.body);
      setResult(data);
      setForm({ title: '', body: '' });
    } catch { setError('შეცდომა გაგზავნისას'); }
    finally { setLoading(false); }
  };

  return (
    <div className="p-8 max-w-xl">
      <PageHeader title="Push შეტყობინებები" sub="გაგზავნეთ შეტყობინება ყველა მომხმარებელს" />

      <div className="bg-surface border border-border rounded-2xl p-6 space-y-4">
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 text-sm text-secondary">
          💡 შეტყობინება გაეგზავნება ყველა აქტიურ მომხმარებელს ვისაც push token აქვს
        </div>

        {error && <div className="bg-error/10 border border-error/30 rounded-xl p-3 text-error text-sm">{error}</div>}
        {result && (
          <div className="bg-success/10 border border-success/30 rounded-xl p-3 text-success text-sm font-bold">
            ✓ გაიგზავნა {result.sent} მომხმარებელთან
          </div>
        )}

        <div>
          <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">სათაური *</label>
          <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
            placeholder="მაგ. სპეციალური შეთავაზება!"
            className="w-full bg-elevated border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
        </div>
        <div>
          <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">შეტყობინება</label>
          <textarea value={form.body} onChange={e => setForm(f => ({ ...f, body: e.target.value }))}
            placeholder="შეტყობინების ტექსტი..."
            rows={4}
            className="w-full bg-elevated border border-border rounded-xl px-4 py-3 text-text text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
        </div>

        <button onClick={send} disabled={loading || !form.title}
          className="w-full py-3 bg-primary hover:bg-primary/90 disabled:opacity-60 text-white font-bold rounded-xl transition-colors">
          {loading ? '⏳ იგზავნება...' : '📲 გაგზავნა ყველასთვის'}
        </button>
      </div>
    </div>
  );
}
