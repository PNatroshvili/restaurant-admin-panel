'use client';

import { useEffect, useState } from 'react';
import { collectionsApi, homeSectionsApi } from '@/lib/api';
import { Collection, HomeSection } from '@/lib/types';
import PageHeader from '@/components/PageHeader';

const FILTER_TYPES = ['none', 'cuisine', 'top_rated', 'discount', 'new'];

const SECTION_LABELS: Record<string, string> = {
  georgian_classics: '🇬🇪 ქართული კლასიკა',
  cuisine_categories: '🍽️ სამზარეულო',
  collections: '🗂️ კოლექციები',
  nearby: '📍 ახლომახლო',
  deals: '⚡ ახლა დაჯავშნე',
  top_rated: '⭐ ტოპ რესტორნები',
  trending: '📈 ტრენდი',
  recently_viewed: '🕐 ახლახანს ნანახი',
  new_restaurants: '🆕 ახალი რესტორნები',
};

const EMPTY_FORM = { titleKa: '', subtitle: '', emoji: '🍽️', accent: '#8B4FCE', bg: '#1A0D2D', filterType: 'none', filterValue: '' };

export default function HomeConfigPage() {
  const [sections, setSections] = useState<HomeSection[]>([]);
  const [collections, setCollections] = useState<Collection[]>([]);
  const [loadingSections, setLoadingSections] = useState(true);
  const [loadingCollections, setLoadingCollections] = useState(true);
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
  const [actionId, setActionId] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editTarget, setEditTarget] = useState<Collection | null>(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const loadSections = async () => {
    setLoadingSections(true);
    try {
      const { data } = await homeSectionsApi.getAll();
      setSections(Array.isArray(data) ? data : []);
    } finally { setLoadingSections(false); }
  };

  const loadCollections = async () => {
    setLoadingCollections(true);
    try {
      const { data } = await collectionsApi.getAll();
      setCollections(Array.isArray(data) ? data : []);
    } finally { setLoadingCollections(false); }
  };

  useEffect(() => {
    loadSections();
    loadCollections();
  }, []);

  const toggleSection = async (key: string) => {
    setTogglingKey(key);
    try {
      const { data } = await homeSectionsApi.toggle(key);
      setSections(prev => prev.map(s => s.sectionKey === key ? { ...s, isActive: data.isActive } : s));
    } finally { setTogglingKey(null); }
  };

  const openCreate = () => {
    setEditTarget(null);
    setForm({ ...EMPTY_FORM });
    setError('');
    setShowForm(true);
  };

  const openEdit = (c: Collection) => {
    setEditTarget(c);
    setForm({
      titleKa: c.titleKa,
      subtitle: c.subtitle || '',
      emoji: c.emoji,
      accent: c.accent,
      bg: c.bg,
      filterType: c.filterType,
      filterValue: c.filterValue || '',
    });
    setError('');
    setShowForm(true);
  };

  const save = async () => {
    if (!form.titleKa || !form.emoji) { setError('სათაური და ემოჯი სავალდებულოა'); return; }
    setSaving(true);
    setError('');
    try {
      if (editTarget) {
        const { data } = await collectionsApi.update(editTarget.id, form);
        setCollections(prev => prev.map(c => c.id === editTarget.id ? data : c));
      } else {
        const { data } = await collectionsApi.create({ ...form, sortOrder: collections.length });
        setCollections(prev => [...prev, data]);
      }
      setShowForm(false);
    } catch (e: any) {
      setError(e?.response?.data?.message || 'შეცდომა');
    } finally { setSaving(false); }
  };

  const deleteCollection = async (c: Collection) => {
    if (!confirm(`წაშალოთ "${c.titleKa}"?`)) return;
    setActionId(c.id);
    try {
      await collectionsApi.delete(c.id);
      setCollections(prev => prev.filter(x => x.id !== c.id));
    } finally { setActionId(null); }
  };

  const toggleCollection = async (c: Collection) => {
    setActionId(c.id);
    try {
      const { data } = await collectionsApi.update(c.id, { isActive: !c.isActive });
      setCollections(prev => prev.map(x => x.id === c.id ? data : x));
    } finally { setActionId(null); }
  };

  return (
    <div className="p-8 space-y-10">
      {/* ── Sections ──────────────────────────────────────────── */}
      <div>
        <PageHeader
          title="Home Screen Sections"
          sub="ჩართეთ ან გამორთეთ მობილური აპლიკაციის სექციები"
        />
        {loadingSections ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {[...Array(9)].map((_, i) => (
              <div key={i} className="bg-surface border border-border rounded-2xl p-4 h-16 animate-pulse" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {sections.map(s => (
              <div
                key={s.sectionKey}
                className={`flex items-center justify-between bg-surface border rounded-2xl px-4 py-3.5 transition-colors ${
                  s.isActive ? 'border-primary/40' : 'border-border opacity-60'
                }`}
              >
                <div>
                  <div className="text-text text-sm font-bold">{SECTION_LABELS[s.sectionKey] || s.titleKa}</div>
                  <div className="text-muted text-xs mt-0.5">{s.sectionKey}</div>
                </div>
                <button
                  onClick={() => toggleSection(s.sectionKey)}
                  disabled={togglingKey === s.sectionKey}
                  className={`relative w-11 h-6 rounded-full transition-colors flex-shrink-0 ml-3 ${
                    s.isActive ? 'bg-primary' : 'bg-elevated'
                  } disabled:opacity-50`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-all ${
                    s.isActive ? 'left-[22px]' : 'left-0.5'
                  }`} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Collections ───────────────────────────────────────── */}
      <div>
        <PageHeader
          title="კოლექციები"
          sub={`სულ ${collections.length} კოლექცია`}
          action={
            <button
              onClick={openCreate}
              className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors"
            >
              + დამატება
            </button>
          }
        />

        {/* Form modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-surface border border-border rounded-2xl w-full max-w-md p-6 shadow-2xl">
              <h2 className="text-lg font-black text-text mb-5">
                {editTarget ? 'კოლექციის რედაქტირება' : 'ახალი კოლექცია'}
              </h2>
              {error && (
                <div className="bg-error/10 border border-error/30 rounded-xl p-3 mb-4 text-error text-sm">{error}</div>
              )}
              <div className="space-y-4">
                {/* Preview */}
                <div
                  className="w-full p-4 rounded-xl border"
                  style={{ backgroundColor: form.bg, borderColor: form.accent + '60' }}
                >
                  <div className="text-3xl mb-1">{form.emoji || '?'}</div>
                  <div className="font-extrabold text-sm" style={{ color: form.accent }}>{form.titleKa || 'სათაური'}</div>
                  <div className="text-xs mt-0.5" style={{ color: form.accent + 'AA' }}>{form.subtitle || 'ქვესათაური'}</div>
                </div>

                {[
                  { key: 'titleKa', label: 'სათაური (ქართ.)', placeholder: 'მაგ. წყვილებისთვის' },
                  { key: 'subtitle', label: 'ქვესათაური', placeholder: 'მაგ. რომანტიული ვახშამი' },
                  { key: 'emoji', label: 'ემოჯი', placeholder: '💑' },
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

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">Accent ფერი</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={form.accent}
                        onChange={e => setForm(f => ({ ...f, accent: e.target.value }))}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0" />
                      <input value={form.accent}
                        onChange={e => setForm(f => ({ ...f, accent: e.target.value }))}
                        className="flex-1 bg-elevated border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">BG ფერი</label>
                    <div className="flex items-center gap-2">
                      <input type="color" value={form.bg}
                        onChange={e => setForm(f => ({ ...f, bg: e.target.value }))}
                        className="w-10 h-10 rounded-lg cursor-pointer border-0" />
                      <input value={form.bg}
                        onChange={e => setForm(f => ({ ...f, bg: e.target.value }))}
                        className="flex-1 bg-elevated border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">ფილტრის ტიპი</label>
                  <select
                    value={form.filterType}
                    onChange={e => setForm(f => ({ ...f, filterType: e.target.value }))}
                    className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary"
                  >
                    {FILTER_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>

                {form.filterType !== 'none' && (
                  <div>
                    <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">ფილტრის მნიშვნელობა</label>
                    <input
                      value={form.filterValue}
                      onChange={e => setForm(f => ({ ...f, filterValue: e.target.value }))}
                      placeholder="მაგ. georgian (cuisine slug)"
                      className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm placeholder-muted focus:outline-none focus:border-primary"
                    />
                  </div>
                )}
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

        {loadingCollections ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="bg-surface border border-border rounded-2xl p-5 h-32 animate-pulse" />
            ))}
          </div>
        ) : collections.length === 0 ? (
          <div className="text-center py-12 text-secondary text-sm">კოლექციები არ არის. დაამატეთ პირველი.</div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {collections.map(c => (
              <div
                key={c.id}
                className={`relative rounded-2xl p-4 border transition-all ${!c.isActive ? 'opacity-50' : ''}`}
                style={{ backgroundColor: c.bg, borderColor: c.accent + '50' }}
              >
                {/* Active toggle pill */}
                <button
                  onClick={() => toggleCollection(c)}
                  disabled={actionId === c.id}
                  className={`absolute top-3 right-3 px-2 py-0.5 rounded-full text-xs font-bold transition-colors ${
                    c.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'
                  }`}
                >
                  {c.isActive ? 'ჩართული' : 'გამორთული'}
                </button>

                <div className="text-3xl mb-2">{c.emoji}</div>
                <div className="font-extrabold text-sm mb-0.5" style={{ color: c.accent }}>{c.titleKa}</div>
                <div className="text-xs mb-3" style={{ color: c.accent + 'AA' }}>{c.subtitle}</div>
                <div className="text-xs text-muted/70 mb-3">
                  {c.filterType !== 'none' ? `🔍 ${c.filterType}: ${c.filterValue}` : '—'}
                </div>

                <div className="flex gap-2">
                  <button onClick={() => openEdit(c)}
                    className="flex-1 py-1.5 bg-white/10 text-white/80 text-xs font-bold rounded-lg hover:bg-white/20 transition-colors">
                    ✏️ რედ.
                  </button>
                  <button onClick={() => deleteCollection(c)} disabled={actionId === c.id}
                    className="px-3 py-1.5 bg-red-500/20 text-red-400 text-xs font-bold rounded-lg hover:bg-red-500/30 transition-colors disabled:opacity-50">
                    🗑
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
