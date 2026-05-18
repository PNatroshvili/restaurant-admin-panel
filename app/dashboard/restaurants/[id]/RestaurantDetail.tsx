'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { restaurantsApi, cuisinesApi } from '@/lib/api';
import Badge from '@/components/Badge';

export default function RestaurantDetailPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const [restaurant, setRestaurant] = useState<any>(null);
  const [cuisines, setCuisines] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({});
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    Promise.all([
      restaurantsApi.getById(id).then(r => { setRestaurant(r.data); setForm(r.data); }),
      cuisinesApi.getAll().then(r => setCuisines(Array.isArray(r.data) ? r.data : [])),
    ]).finally(() => setLoading(false));
  }, [id]);

  const save = async () => {
    setSaving(true);
    try {
      const { name, address, city, district, phone, description, discountPercent, cuisineId } = form;
      await restaurantsApi.update(id, { name, address, city, district, phone, description, discountPercent: +discountPercent || 0, cuisineId });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally { setSaving(false); }
  };

  const updateStatus = async (status: string) => {
    await restaurantsApi.updateStatus(id, status);
    setRestaurant((r: any) => ({ ...r, status }));
    setForm((f: any) => ({ ...f, status }));
  };

  if (loading) return (
    <div className="p-8 flex items-center justify-center h-full">
      <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );

  if (!restaurant) return <div className="p-8 text-muted">რესტორანი ვერ მოიძებნა</div>;

  const cover = restaurant.photos?.find((p: any) => p.isCover)?.url || restaurant.photos?.[0]?.url;

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-6">
        <button onClick={() => router.back()} className="text-secondary hover:text-text transition-colors text-sm">← უკან</button>
        <div className="flex-1">
          <h1 className="text-xl font-black text-text">{restaurant.name}</h1>
          <div className="flex items-center gap-2 mt-1">
            <Badge value={restaurant.status} />
            {restaurant.ratingAvg > 0 && <span className="text-warning text-sm font-bold">★ {Number(restaurant.ratingAvg).toFixed(1)}</span>}
          </div>
        </div>
        {saved && <span className="text-success text-sm font-bold">✓ შენახულია</span>}
        <button onClick={save} disabled={saving}
          className="bg-primary hover:bg-primary/90 text-white text-sm font-bold px-5 py-2.5 rounded-xl disabled:opacity-60 transition-colors">
          {saving ? 'შენახვა...' : 'შენახვა'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: form */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-surface border border-border rounded-2xl p-5 space-y-4">
            <h2 className="font-bold text-text text-sm border-b border-border pb-3">ძირითადი ინფორმაცია</h2>
            {[
              { key: 'name', label: 'სახელი' },
              { key: 'address', label: 'მისამართი' },
              { key: 'city', label: 'ქალაქი' },
              { key: 'district', label: 'უბანი' },
              { key: 'phone', label: 'ტელეფონი' },
            ].map(({ key, label }) => (
              <div key={key}>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">{label}</label>
                <input
                  value={form[key] || ''}
                  onChange={e => setForm((f: any) => ({ ...f, [key]: e.target.value }))}
                  className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            ))}
            <div>
              <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">აღწერა</label>
              <textarea
                value={form.description || ''}
                onChange={e => setForm((f: any) => ({ ...f, description: e.target.value }))}
                rows={3}
                className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors resize-none"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">ფასდაკლება (%)</label>
                <input type="number" min="0" max="100"
                  value={form.discountPercent || ''}
                  onChange={e => setForm((f: any) => ({ ...f, discountPercent: e.target.value }))}
                  className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-secondary text-xs font-semibold uppercase tracking-wider mb-1.5">სამზარეულო</label>
                <select value={form.cuisineId || ''}
                  onChange={e => setForm((f: any) => ({ ...f, cuisineId: e.target.value }))}
                  className="w-full bg-elevated border border-border rounded-xl px-4 py-2.5 text-text text-sm focus:outline-none focus:border-primary transition-colors">
                  <option value="">— აირჩიეთ —</option>
                  {cuisines.map((c: any) => (
                    <option key={c.id} value={c.id}>{c.icon} {c.name}</option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Right: status + photos */}
        <div className="space-y-4">
          {/* Cover photo */}
          <div className="bg-surface border border-border rounded-2xl overflow-hidden">
            {cover ? (
              <img src={cover} alt="" className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-elevated flex items-center justify-center text-muted text-3xl">🏠</div>
            )}
          </div>

          {/* Status actions */}
          <div className="bg-surface border border-border rounded-2xl p-4 space-y-2">
            <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">სტატუსი</h3>
            <div className="flex flex-wrap gap-2">
              {restaurant.status !== 'approved' && (
                <button onClick={() => updateStatus('approved')}
                  className="flex-1 py-2 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 transition-colors">
                  ✓ დამტკიცება
                </button>
              )}
              {restaurant.status !== 'rejected' && (
                <button onClick={() => updateStatus('rejected')}
                  className="flex-1 py-2 bg-error/15 text-error text-xs font-bold rounded-lg hover:bg-error/25 transition-colors">
                  ✗ უარყოფა
                </button>
              )}
              {restaurant.status === 'approved' && (
                <button onClick={() => updateStatus('suspended')}
                  className="flex-1 py-2 bg-warning/15 text-warning text-xs font-bold rounded-lg hover:bg-warning/25 transition-colors">
                  ⏸ შეჩერება
                </button>
              )}
              {restaurant.status === 'suspended' && (
                <button onClick={() => updateStatus('approved')}
                  className="flex-1 py-2 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 transition-colors">
                  ▶ გააქტიურება
                </button>
              )}
            </div>
          </div>

          {/* Photos */}
          {restaurant.photos?.length > 0 && (
            <div className="bg-surface border border-border rounded-2xl p-4">
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">ფოტოები ({restaurant.photos.length})</h3>
              <div className="grid grid-cols-2 gap-2">
                {restaurant.photos.map((p: any) => (
                  <div key={p.id} className="relative group">
                    <img src={p.url} alt="" className="w-full h-20 object-cover rounded-lg" />
                    {p.isCover && (
                      <span className="absolute top-1 left-1 bg-primary text-white text-xs font-bold px-1.5 py-0.5 rounded">Cover</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Working hours */}
          {restaurant.workingHours?.length > 0 && (
            <div className="bg-surface border border-border rounded-2xl p-4">
              <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">სამუშაო საათები</h3>
              {['კვი','ორშ','სამ','ოთხ','ხუთ','პარ','შაბ'].map((day, i) => {
                const wh = restaurant.workingHours.find((w: any) => w.day === i);
                return (
                  <div key={i} className="flex justify-between text-xs py-1">
                    <span className="text-secondary">{day}</span>
                    {wh?.isClosed ? <span className="text-error">დახ.</span> : <span className="text-text">{wh?.open}–{wh?.close}</span>}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
