'use client';

import { useEffect, useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { restaurantsApi, cuisinesApi } from '@/lib/api';
import { Restaurant } from '@/lib/types';
import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';

const STATUSES = ['all', 'pending', 'approved', 'rejected', 'suspended', 'draft'];

const EMPTY_FORM = { name: '', address: '', city: 'თბილისი', district: '', phone: '', description: '', latitude: '41.6938', longitude: '44.8015', cuisineId: '' };

export default function RestaurantsPage() {
  const router = useRouter();
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [cuisines, setCuisines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState('');

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filter !== 'all') params.status = filter;
      if (search) params.q = search;
      const { data } = await restaurantsApi.getAll(params);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setRestaurants(list);
      setTotal(data?.total ?? list.length);
    } catch { setRestaurants([]); }
    finally { setLoading(false); }
  }, [filter, search, page]);

  useEffect(() => { load(); }, [load]);
  useEffect(() => { cuisinesApi.getAll().then(r => setCuisines(Array.isArray(r.data) ? r.data : [])); }, []);

  const updateStatus = async (id: string, status: string) => {
    setActionId(id);
    try {
      await restaurantsApi.updateStatus(id, status);
      setRestaurants(prev => prev.map(r => r.id === id ? { ...r, status: status as any } : r));
    } finally { setActionId(null); }
  };

  const deleteRestaurant = async (id: string, name: string) => {
    if (!confirm(`წაშალოთ "${name}"?`)) return;
    setActionId(id);
    try {
      await restaurantsApi.delete(id);
      setRestaurants(prev => prev.filter(r => r.id !== id));
    } finally { setActionId(null); }
  };

  const createRestaurant = async () => {
    if (!form.name || !form.address) { setCreateError('სახელი და მისამართი სავალდებულოა'); return; }
    setSaving(true); setCreateError('');
    try {
      await restaurantsApi.create({ ...form, latitude: +form.latitude, longitude: +form.longitude });
      setShowCreate(false);
      setForm(EMPTY_FORM);
      load();
    } catch (e: any) {
      setCreateError(e?.response?.data?.message || 'შეცდომა');
    } finally { setSaving(false); }
  };

  return (
    <div className="p-8">
      <PageHeader title="რესტორნები" sub={`სულ ${total}`}
        action={
          <button onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white text-sm font-bold px-4 py-2.5 rounded-xl transition-colors">
            + ახალი რესტორანი
          </button>
        }
      />

      {/* Create modal */}
      {showCreate && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h2 className="font-black text-text">ახალი რესტორანი</h2>
              <button onClick={() => setShowCreate(false)} className="text-muted hover:text-text text-xl">×</button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3">
              {createError && <div className="bg-error/10 border border-error/30 rounded-xl p-3 text-error text-sm">{createError}</div>}
              {[
                { key: 'name', label: 'სახელი *' },
                { key: 'address', label: 'მისამართი *' },
                { key: 'city', label: 'ქალაქი' },
                { key: 'district', label: 'უბანი' },
                { key: 'phone', label: 'ტელეფონი' },
              ].map(({ key, label }) => (
                <div key={key}>
                  <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1">{label}</label>
                  <input value={(form as any)[key]}
                    onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
                </div>
              ))}
              <div>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1">აღწერა</label>
                <textarea value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                  rows={2} className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors resize-none" />
              </div>
              <div>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1">სამზარეულო</label>
                <select value={form.cuisineId} onChange={e => setForm(f => ({ ...f, cuisineId: e.target.value }))}
                  className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors">
                  <option value="">— აირჩიეთ —</option>
                  {cuisines.map((c: any) => <option key={c.id} value={c.id}>{c.icon} {c.name}</option>)}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[{ key: 'latitude', label: 'განედი (Lat)' }, { key: 'longitude', label: 'გრძედი (Lng)' }].map(({ key, label }) => (
                  <div key={key}>
                    <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1">{label}</label>
                    <input value={(form as any)[key]} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                      className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
                  </div>
                ))}
              </div>
            </div>
            <div className="px-5 py-4 border-t border-border flex gap-3">
              <button onClick={() => setShowCreate(false)}
                className="flex-1 py-2.5 bg-elevated text-secondary text-sm font-bold rounded-xl hover:text-text transition-colors">გაუქმება</button>
              <button onClick={createRestaurant} disabled={saving}
                className="flex-1 py-2.5 bg-primary text-white text-sm font-bold rounded-xl hover:bg-primary/90 disabled:opacity-60 transition-colors">
                {saving ? 'შენახვა...' : 'შექმნა'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="ძიება სახელით..."
          className="bg-surface border border-border rounded-xl px-4 py-2 text-text text-sm placeholder-muted focus:outline-none focus:border-primary w-64" />
        <div className="flex flex-wrap gap-2">
          {STATUSES.map(s => (
            <button key={s} onClick={() => { setFilter(s); setPage(1); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                filter === s ? 'bg-primary border-primary text-white' : 'border-border text-secondary hover:border-primary/50 hover:text-text'}`}>
              {s === 'all' ? 'ყველა' : s === 'pending' ? 'მოლოდინში' : s === 'approved' ? 'დამტ.' : s === 'rejected' ? 'უარყ.' : s === 'suspended' ? 'შეჩ.' : 'მონახ.'}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">სახელი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">მისამართი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">სტატუსი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">რეიტინგი</th>
                <th className="text-right px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(5)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-elevated rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : restaurants.length === 0 ? (
                <tr><td colSpan={5} className="px-5 py-12 text-center text-muted">რესტორნი არ მოიძებნა</td></tr>
              ) : restaurants.map(r => (
                <tr key={r.id} className="hover:bg-elevated/50 transition-colors cursor-pointer"
                  onClick={() => router.push(`/dashboard/restaurants/detail?id=${r.id}`)}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      {(r as any).cover_photo ? (
                        <img src={(r as any).cover_photo} alt="" className="w-9 h-9 rounded-lg object-cover flex-shrink-0" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-elevated flex items-center justify-center text-muted flex-shrink-0">🏠</div>
                      )}
                      <div>
                        <div className="text-text font-semibold">{r.name}</div>
                        {r.cuisine && <div className="text-muted text-xs">{r.cuisine.icon} {r.cuisine.name}</div>}
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4 text-secondary max-w-xs truncate">{r.address}</td>
                  <td className="px-5 py-4"><Badge value={r.status} /></td>
                  <td className="px-5 py-4">
                    {r.ratingAvg > 0
                      ? <span className="text-warning font-bold">★ {Number(r.ratingAvg).toFixed(1)}</span>
                      : <span className="text-muted">—</span>}
                  </td>
                  <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      {r.status === 'pending' && (<>
                        <button onClick={() => updateStatus(r.id, 'approved')} disabled={actionId === r.id}
                          className="px-3 py-1.5 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 disabled:opacity-50">✓</button>
                        <button onClick={() => updateStatus(r.id, 'rejected')} disabled={actionId === r.id}
                          className="px-3 py-1.5 bg-error/15 text-error text-xs font-bold rounded-lg hover:bg-error/25 disabled:opacity-50">✗</button>
                      </>)}
                      {r.status === 'approved' && (
                        <button onClick={() => updateStatus(r.id, 'suspended')} disabled={actionId === r.id}
                          className="px-3 py-1.5 bg-warning/15 text-warning text-xs font-bold rounded-lg hover:bg-warning/25 disabled:opacity-50">⏸</button>
                      )}
                      {r.status === 'suspended' && (
                        <button onClick={() => updateStatus(r.id, 'approved')} disabled={actionId === r.id}
                          className="px-3 py-1.5 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 disabled:opacity-50">▶</button>
                      )}
                      <button onClick={() => deleteRestaurant(r.id, r.name)} disabled={actionId === r.id}
                        className="px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 disabled:opacity-50">🗑</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {total > 20 && (
          <div className="px-5 py-3 border-t border-border flex items-center justify-between">
            <span className="text-muted text-xs">{(page-1)*20+1}–{Math.min(page*20,total)} / {total}</span>
            <div className="flex gap-2">
              <button onClick={() => setPage(p => Math.max(1,p-1))} disabled={page===1}
                className="px-3 py-1.5 bg-elevated text-secondary text-xs font-bold rounded-lg disabled:opacity-40 hover:text-text">← წინა</button>
              <button onClick={() => setPage(p => p+1)} disabled={page*20>=total}
                className="px-3 py-1.5 bg-elevated text-secondary text-xs font-bold rounded-lg disabled:opacity-40 hover:text-text">შემდეგი →</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
