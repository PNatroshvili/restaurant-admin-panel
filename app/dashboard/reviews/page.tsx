'use client';

import { useEffect, useState, useCallback } from 'react';
import { reviewsApi } from '@/lib/api';
import { Review } from '@/lib/types';
import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';

const STARS = ['⭐', '⭐⭐', '⭐⭐⭐', '⭐⭐⭐⭐', '⭐⭐⭐⭐⭐'];
const STATUSES = ['all', 'pending', 'approved', 'hidden'];

export default function ReviewsPage() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filter !== 'all') params.status = filter;
      const { data } = await reviewsApi.getAll(params);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setReviews(list);
      setTotal(data?.total ?? list.length);
    } catch { setReviews([]); }
    finally { setLoading(false); }
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: 'approved' | 'hidden') => {
    setActionId(id);
    try {
      await reviewsApi.updateStatus(id, status);
      setReviews(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    } finally { setActionId(null); }
  };

  const deleteReview = async (id: string) => {
    if (!confirm('წაშალოთ ეს შეფასება?')) return;
    setActionId(id);
    try {
      await reviewsApi.delete(id);
      setReviews(prev => prev.filter(r => r.id !== id));
    } finally { setActionId(null); }
  };

  return (
    <div className="p-8">
      <PageHeader title="შეფასებები" sub={`სულ ${total}`} />

      <div className="flex gap-2 mb-5">
        {STATUSES.map(s => (
          <button key={s}
            onClick={() => { setFilter(s); setPage(1); }}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
              filter === s ? 'bg-primary border-primary text-white' : 'border-border text-secondary hover:border-primary/50 hover:text-text'
            }`}
          >
            {s === 'all' ? 'ყველა' : s === 'pending' ? 'მოლოდინში' : s === 'approved' ? 'დამტკიცებული' : 'დამალული'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {loading ? (
          [...Array(4)].map((_, i) => (
            <div key={i} className="bg-surface border border-border rounded-2xl p-5">
              <div className="h-4 bg-elevated rounded animate-pulse w-1/3 mb-3" />
              <div className="h-3 bg-elevated rounded animate-pulse w-2/3" />
            </div>
          ))
        ) : reviews.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-12 text-center text-muted">შეფასება არ მოიძებნა</div>
        ) : reviews.map(r => (
          <div key={r.id} className="bg-surface border border-border rounded-2xl p-5 hover:border-border/80 transition-colors">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 min-w-0">
                {/* Header */}
                <div className="flex items-center gap-3 mb-2 flex-wrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-xs">
                      {r.user?.name?.[0]?.toUpperCase() || '?'}
                    </div>
                    <span className="text-text font-bold text-sm">{r.user?.name || '—'}</span>
                  </div>
                  <span className="text-muted text-xs">→</span>
                  <span className="text-secondary text-sm font-semibold">{r.restaurant?.name || '—'}</span>
                  <span className="text-warning text-sm font-bold">{'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)}</span>
                  <Badge value={r.status} />
                  <span className="text-muted text-xs ml-auto">
                    {new Date(r.createdAt).toLocaleDateString('ka-GE')}
                  </span>
                </div>
                {/* Comment */}
                {r.comment && (
                  <p className="text-secondary text-sm leading-relaxed bg-elevated rounded-xl px-4 py-3 mt-2">
                    "{r.comment}"
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 flex-shrink-0">
                {r.status !== 'approved' && (
                  <button onClick={() => updateStatus(r.id, 'approved')}
                    disabled={actionId === r.id}
                    className="px-3 py-1.5 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 transition-colors disabled:opacity-50">
                    ✓ დამტკიცება
                  </button>
                )}
                {r.status !== 'hidden' && (
                  <button onClick={() => updateStatus(r.id, 'hidden')}
                    disabled={actionId === r.id}
                    className="px-3 py-1.5 bg-warning/15 text-warning text-xs font-bold rounded-lg hover:bg-warning/25 transition-colors disabled:opacity-50">
                    👁 დამალვა
                  </button>
                )}
                <button onClick={() => deleteReview(r.id)}
                  disabled={actionId === r.id}
                  className="px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 transition-colors disabled:opacity-50">
                  🗑
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {total > 20 && (
        <div className="mt-4 flex items-center justify-between">
          <span className="text-muted text-xs">{(page-1)*20+1}–{Math.min(page*20, total)} / {total}</span>
          <div className="flex gap-2">
            <button onClick={() => setPage(p => Math.max(1, p-1))} disabled={page === 1}
              className="px-3 py-1.5 bg-surface border border-border text-secondary text-xs font-bold rounded-lg disabled:opacity-40 hover:text-text transition-colors">← წინა</button>
            <button onClick={() => setPage(p => p+1)} disabled={page * 20 >= total}
              className="px-3 py-1.5 bg-surface border border-border text-secondary text-xs font-bold rounded-lg disabled:opacity-40 hover:text-text transition-colors">შემდეგი →</button>
          </div>
        </div>
      )}
    </div>
  );
}
