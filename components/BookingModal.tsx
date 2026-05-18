'use client';

import { useEffect, useState } from 'react';
import { bookingsApi } from '@/lib/api';
import Badge from './Badge';

interface Props { bookingId: string | null; onClose: () => void; }

export default function BookingModal({ bookingId, onClose }: Props) {
  const [booking, setBooking] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!bookingId) return;
    setLoading(true);
    bookingsApi.getById(bookingId).then(r => setBooking(r.data)).finally(() => setLoading(false));
  }, [bookingId]);

  if (!bookingId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-md shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <h2 className="font-black text-text">ჯავშნის დეტალები</h2>
          <button onClick={onClose} className="text-muted hover:text-text text-xl leading-none">×</button>
        </div>
        {loading ? (
          <div className="p-8 flex items-center justify-center">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : booking ? (
          <div className="p-5 space-y-4">
            <Row label="სტატუსი" value={<Badge value={booking.status} />} />
            <Row label="რესტორანი" value={booking.restaurant?.name} />
            <Row label="მისამართი" value={booking.restaurant?.address} />
            <div className="border-t border-border pt-4">
              <p className="text-xs font-bold text-muted uppercase tracking-wider mb-3">მომხმარებელი</p>
              <Row label="სახელი" value={booking.user?.name} />
              <Row label="ტელეფონი" value={booking.user?.phone || '—'} />
              <Row label="Email" value={booking.user?.email || '—'} />
            </div>
            <div className="border-t border-border pt-4">
              <p className="text-xs font-bold text-muted uppercase tracking-wider mb-3">ჯავშნის ინფო</p>
              <Row label="თარიღი" value={booking.date} />
              <Row label="დრო" value={booking.time} />
              <Row label="სტუმრები" value={`${booking.guestsCount} პირი`} />
              {booking.comment && <Row label="კომენტარი" value={booking.comment} />}
            </div>
          </div>
        ) : <div className="p-8 text-center text-muted">ვერ ჩაიტვირთა</div>}
        <div className="px-5 py-4 border-t border-border">
          <button onClick={onClose}
            className="w-full py-2.5 bg-elevated text-secondary text-sm font-bold rounded-xl hover:text-text transition-colors">
            დახურვა
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: any }) {
  return (
    <div className="flex justify-between items-start gap-4 py-1">
      <span className="text-muted text-xs font-semibold flex-shrink-0">{label}</span>
      <span className="text-text text-xs font-medium text-right">{value ?? '—'}</span>
    </div>
  );
}
