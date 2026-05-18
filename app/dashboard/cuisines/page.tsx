'use client';

import { useEffect, useState } from 'react';
import { cuisinesApi } from '@/lib/api';
import { Cuisine } from '@/lib/types';
import PageHeader from '@/components/PageHeader';

export default function CuisinesPage() {
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Cuisine | null>(null);
  const [form, setForm] = useState({ name: '', slug: '', icon: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    try {
      const { data } = await cuisinesApi.getAll();
      setCuisines(Array.isArray(data) ? data : []);
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditTarget(null);
    setForm({ name: '', slug: '', icon: '' });
    setError('');
    setShowForm(true);
  };

  const openEdit = (c: Cuisine) => {
    setEditTarget(c);
    setForm({ name: c.name, slug: c.slug, icon: c.icon || '' });
    setError('');
    setShowForm(true);
  };

  const save = async () => {
    if (!form.name || !form.slug) { setError('სახელი და slug სავალდებულოა'); return; }
    setSaving(true);
    setError('');
    try {
      if (editTarget) {
        await cuisinesApi.update(editTarget.id, form);
        setCuisines(prev => prev.map(c => c.id === editTarget.id ? { ...c, ...form } : c));
      } else {
        const { data } = await cuisinesApi.create(form);
        setCuisines(prev => [...prev, data]);
      }
      setShowForm(false);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'შეცდომა');
    } finally { setSaving(false); }
  };

  const deleteCuisine = async (c: Cuisine) => {
    if (!confirm(`წაშალოთ "${c.name}"?`)) return;
    setActionId(c.id);
    try {
      await cuisinesApi.delete(c.id);
      setCuisines(prev => prev.filter(x => x.id !== c.id));
    } finally { setActionId(null); }
  };

  return (
    <div className="p-8">
      <PageHeader
        title="სამზარეულოს კატეგორიები"
        sub={`სულ ${cuisines.length}`}
        action={
          <button onClick={openCreate}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
            + დამატება
          </button>
        }
      />

      {/* Form modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl">
            <h2 className="text-lg font-black text-text mb-5">
              {editTarget ? 'კატეგორიის რედაქტირება' : 'ახალი კატეგორია'}
            </h2>
            {error && (
              <div className="bg-error/10 border border-error/30 rounded-xl p-3 mb-4 text-error text-sm">{error}</div>
            )}
            <div className="space-y-4">
              {[
                { key: 'name', label: 'სახელი', placeholder: 'მაგ. გრილი' },
                { key: 'slug', label: 'Slug', placeholder: 'magal. grill' },
                { key: 'icon', label: 'ემოჯი / ხატულა', placeholder: '🍖' },
              ].map(({ key, label, placeholder }) => (
                <div key={key}>
                  <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">{label}</label>
                  <input
                    value={(form as any)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    placeholder={placeholder}
                    className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm placeholder-muted focus:outline-none focus:border-primary transition-colors"
                  />
                </div>
              ))}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setShowForm(false)}
                className="flex-1 py-2.5 bg-elevated text-secondary text-sm font-bold rounded-xl hover:text-text transition-colors">
                გაუქმება
              </button>
              <button onClick={save} disabled={saving}
                className="flex-1 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 disabled:opacity-60 transition-colors">
                {saving ? 'შენახვა...' : 'შენახვა'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl p-5 h-24 animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {cuisines.map(c => (
            <div key={c.id} className="bg-surface border border-border rounded-2xl p-5 hover:border-primary/40 transition-colors group">
              <div className="text-3xl mb-3">{c.icon || '🍽️'}</div>
              <div className="text-text font-bold text-sm">{c.name}</div>
              <div className="text-muted text-xs mt-0.5">{c.slug}</div>
              <div className="flex gap-2 mt-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <button onClick={() => openEdit(c)}
                  className="flex-1 py-1.5 bg-elevated text-secondary text-xs font-bold rounded-lg hover:text-text transition-colors">
                  ✏️ რედ.
                </button>
                <button onClick={() => deleteCuisine(c)} disabled={actionId === c.id}
                  className="px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 transition-colors disabled:opacity-50">
                  🗑
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
