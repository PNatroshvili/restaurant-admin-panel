'use client';

import { useEffect, useState } from 'react';
import { usersApi, notificationsApi } from '@/lib/api';
import Badge from './Badge';

interface Props { userId: string | null; onClose: () => void; }

export default function UserModal({ userId, onClose }: Props) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [notifForm, setNotifForm] = useState({ title: '', body: '' });
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    usersApi.getById(userId).then(r => setUser(r.data)).finally(() => setLoading(false));
  }, [userId]);

  const verifyEmail = async () => {
    if (!userId) return;
    setVerifying(true);
    try {
      await usersApi.verifyEmail(userId);
      setUser((u: any) => ({ ...u, emailVerified: true }));
    } finally { setVerifying(false); }
  };

  const sendNotif = async () => {
    if (!notifForm.title || !userId) return;
    setSending(true);
    try {
      await notificationsApi.sendUser(userId, notifForm.title, notifForm.body);
      setSent(true); setTimeout(() => setSent(false), 2000);
      setNotifForm({ title: '', body: '' });
    } finally { setSending(false); }
  };

  if (!userId) return null;

  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
      <div className="bg-surface border border-border rounded-2xl w-full max-w-lg shadow-2xl max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border flex-shrink-0">
          <h2 className="font-black text-text">მომხმარებლის პროფილი</h2>
          <button onClick={onClose} className="text-muted hover:text-text text-xl leading-none">×</button>
        </div>
        <div className="overflow-y-auto flex-1">
          {loading ? (
            <div className="p-8 flex items-center justify-center">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
            </div>
          ) : user ? (
            <div className="p-5 space-y-5">
              {/* Profile */}
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-xl">
                  {user.name?.[0]?.toUpperCase()}
                </div>
                <div>
                  <div className="text-text font-black text-lg">{user.name}</div>
                  <div className="flex gap-2 mt-1">
                    <Badge value={user.role} />
                    <Badge value={user.status} />
                  </div>
                </div>
              </div>
              {user.email && !user.emailVerified && (
                <div className="flex items-center justify-between bg-warning/10 border border-warning/30 rounded-xl px-4 py-2.5">
                  <span className="text-warning text-xs font-semibold">Email არ არის დადასტურებული</span>
                  <button onClick={verifyEmail} disabled={verifying}
                    className="px-3 py-1 bg-warning text-black text-xs font-bold rounded-lg hover:bg-warning/80 disabled:opacity-60 transition-colors">
                    {verifying ? '...' : 'დადასტურება'}
                  </button>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div className="bg-elevated rounded-xl p-3">
                  <div className="text-muted text-xs mb-1">Email</div>
                  <div className="text-text font-semibold truncate">{user.email || '—'}</div>
                </div>
                <div className="bg-elevated rounded-xl p-3">
                  <div className="text-muted text-xs mb-1">ტელეფონი</div>
                  <div className="text-text font-semibold">{user.phone || '—'}</div>
                </div>
                <div className="bg-elevated rounded-xl p-3">
                  <div className="text-muted text-xs mb-1">რეგისტრაცია</div>
                  <div className="text-text font-semibold">{new Date(user.createdAt).toLocaleDateString('ka-GE')}</div>
                </div>
                <div className="bg-elevated rounded-xl p-3">
                  <div className="text-muted text-xs mb-1">ლოიალობა</div>
                  <div className="text-text font-semibold">{user.loyaltyPoints} ქულა</div>
                </div>
              </div>

              {/* Bookings */}
              {user.bookings?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-2">ჯავშნები ({user.bookings.length})</h3>
                  <div className="space-y-2">
                    {user.bookings.map((b: any) => (
                      <div key={b.id} className="bg-elevated rounded-xl px-3 py-2 flex items-center justify-between">
                        <div>
                          <div className="text-text text-xs font-semibold">{b.restaurant?.name}</div>
                          <div className="text-muted text-xs">{b.date} · {b.time} · {b.guestsCount} სტ.</div>
                        </div>
                        <Badge value={b.status} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Reviews */}
              {user.reviews?.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-2">შეფასებები ({user.reviews.length})</h3>
                  <div className="space-y-2">
                    {user.reviews.map((r: any) => (
                      <div key={r.id} className="bg-elevated rounded-xl px-3 py-2">
                        <div className="flex justify-between items-center">
                          <span className="text-text text-xs font-semibold">{r.restaurant?.name}</span>
                          <span className="text-warning text-xs">{'★'.repeat(r.rating)}</span>
                        </div>
                        {r.comment && <div className="text-muted text-xs mt-1 line-clamp-2">"{r.comment}"</div>}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Send notification */}
              <div className="border-t border-border pt-4">
                <h3 className="text-xs font-bold text-muted uppercase tracking-wider mb-3">Push შეტყობინება</h3>
                <div className="space-y-2">
                  <input value={notifForm.title} onChange={e => setNotifForm(f => ({ ...f, title: e.target.value }))}
                    placeholder="სათაური"
                    className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
                  <input value={notifForm.body} onChange={e => setNotifForm(f => ({ ...f, body: e.target.value }))}
                    placeholder="შეტყობინება"
                    className="w-full bg-elevated border border-border rounded-xl px-3 py-2 text-text text-sm focus:outline-none focus:border-primary transition-colors" />
                  <button onClick={sendNotif} disabled={sending || !notifForm.title}
                    className="w-full py-2 bg-primary text-white text-xs font-bold rounded-xl hover:bg-primary/90 disabled:opacity-60 transition-colors">
                    {sent ? '✓ გაიგზავნა!' : sending ? 'იგზავნება...' : '📲 გაგზავნა'}
                  </button>
                </div>
              </div>
            </div>
          ) : <div className="p-8 text-center text-muted">ვერ ჩაიტვირთა</div>}
        </div>
        <div className="px-5 py-4 border-t border-border flex-shrink-0">
          <button onClick={onClose}
            className="w-full py-2.5 bg-elevated text-secondary text-sm font-bold rounded-xl hover:text-text transition-colors">
            დახურვა
          </button>
        </div>
      </div>
    </div>
  );
}
