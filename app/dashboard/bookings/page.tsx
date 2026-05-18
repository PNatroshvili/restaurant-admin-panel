'use client';

import { useEffect, useState, useCallback } from 'react';
import { bookingsApi } from '@/lib/api';
import { Booking } from '@/lib/types';
import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import BookingModal from '@/components/BookingModal';

const STATUSES = ['all', 'pending', 'confirmed', 'cancelled', 'rejected'];

function exportCSV(data: any[]) {
  const rows = [
    ['ID', 'რესტორანი', 'მომხმარებელი', 'ტელეფონი', 'თარიღი', 'დრო', 'სტუმრები', 'სტატუსი'],
    ...data.map(b => [b.id, b.restaurant?.name, b.user?.name, b.user?.phone || b.user?.email, b.date, b.time, b.guestsCount, b.status]),
  ];
  const csv = rows.map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `bookings-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

export default function BookingsPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (filter !== 'all') params.status = filter;
      const { data } = await bookingsApi.getAll(params);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setBookings(list);
      setTotal(data?.total ?? list.length);
    } catch { setBookings([]); }
    finally { setLoading(false); }
  }, [filter, page]);

  useEffect(() => { load(); }, [load]);

  const updateStatus = async (id: string, status: string) => {
    setActionId(id);
    try {
      await bookingsApi.updateStatus(id, status);
      setBookings(prev => prev.map(b => b.id === id ? { ...b, status: status as any } : b));
    } finally { setActionId(null); }
  };

  return (
    <div className="p-8">
      <PageHeader title="ჯავშნები" sub={`სულ ${total}`}
        action={
          <button onClick={() => exportCSV(bookings)}
            className="flex items-center gap-2 bg-elevated border border-border text-secondary text-sm font-bold px-4 py-2.5 rounded-xl hover:text-text transition-colors">
            ↓ CSV
          </button>
        }
      />

      <div className="flex flex-wrap gap-2 mb-5">
        {STATUSES.map(s => (
          <button key={s} onClick={() => { setFilter(s); setPage(1); }}
            className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
              filter === s ? 'bg-primary border-primary text-white' : 'border-border text-secondary hover:border-primary/50 hover:text-text'}`}>
            {s === 'all' ? 'ყველა' : s === 'pending' ? 'მოლოდინში' : s === 'confirmed' ? 'დადასტ.' : s === 'cancelled' ? 'გაუქმ.' : 'უარყ.'}
          </button>
        ))}
      </div>

      <BookingModal bookingId={selectedId} onClose={() => setSelectedId(null)} />

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">რესტორანი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">მომხმარებელი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">თარიღი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">სტუმ.</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">სტატუსი</th>
                <th className="text-right px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">მოქმედება</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i}>{[...Array(6)].map((_, j) => (
                    <td key={j} className="px-5 py-4"><div className="h-4 bg-elevated rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : bookings.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-muted">ჯავშანი არ მოიძებნა</td></tr>
              ) : bookings.map(b => (
                <tr key={b.id} className="hover:bg-elevated/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedId(b.id)}>
                  <td className="px-5 py-4">
                    <div className="text-text font-semibold">{b.restaurant?.name || '—'}</div>
                    <div className="text-muted text-xs">{b.restaurant?.address}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-text font-semibold">{b.user?.name || '—'}</div>
                    <div className="text-muted text-xs">{b.user?.phone || b.user?.email || ''}</div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-text font-semibold">{b.date}</div>
                    <div className="text-muted text-xs">{b.time}</div>
                  </td>
                  <td className="px-5 py-4 text-text font-semibold">{b.guestsCount}</td>
                  <td className="px-5 py-4"><Badge value={b.status} /></td>
                  <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      {b.status === 'pending' && (
                        <>
                          <button onClick={() => updateStatus(b.id, 'confirmed')} disabled={actionId === b.id}
                            className="px-3 py-1.5 bg-success/15 text-success text-xs font-bold rounded-lg hover:bg-success/25 transition-colors disabled:opacity-50">✓</button>
                          <button onClick={() => updateStatus(b.id, 'rejected')} disabled={actionId === b.id}
                            className="px-3 py-1.5 bg-error/15 text-error text-xs font-bold rounded-lg hover:bg-error/25 transition-colors disabled:opacity-50">✗</button>
                        </>
                      )}
                      {b.status === 'confirmed' && (
                        <button onClick={() => updateStatus(b.id, 'cancelled')} disabled={actionId === b.id}
                          className="px-3 py-1.5 bg-error/15 text-error text-xs font-bold rounded-lg hover:bg-error/25 transition-colors disabled:opacity-50">გაუქმება</button>
                      )}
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
