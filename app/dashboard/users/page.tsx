'use client';

import { useEffect, useState, useCallback } from 'react';
import { usersApi } from '@/lib/api';
import { User } from '@/lib/types';
import Badge from '@/components/Badge';
import PageHeader from '@/components/PageHeader';
import UserModal from '@/components/UserModal';

const ROLES = ['all', 'user', 'restaurant_manager', 'admin'];

function exportCSV(data: any[]) {
  const rows = [
    ['ID', 'სახელი', 'Email', 'ტელეფონი', 'როლი', 'სტატუსი', 'რეგისტრაცია'],
    ...data.map(u => [u.id, u.name, u.email, u.phone, u.role, u.status, u.createdAt?.slice(0,10)]),
  ];
  const csv = rows.map(r => r.map(c => `"${c ?? ''}"`).join(',')).join('\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = `users-${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [role, setRole] = useState('all');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [actionId, setActionId] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params: any = { page, limit: 20 };
      if (role !== 'all') params.role = role;
      if (search) params.q = search;
      const { data } = await usersApi.getAll(params);
      const list = Array.isArray(data) ? data : (data?.data || []);
      setUsers(list);
      setTotal(data?.total ?? list.length);
    } catch { setUsers([]); }
    finally { setLoading(false); }
  }, [role, search, page]);

  useEffect(() => { load(); }, [load]);

  const toggleBlock = async (u: User) => {
    setActionId(u.id);
    const newStatus = u.status === 'active' ? 'blocked' : 'active';
    try {
      await usersApi.updateStatus(u.id, newStatus);
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, status: newStatus } : x));
    } finally { setActionId(null); }
  };

  const changeRole = async (u: User, newRole: string) => {
    setActionId(u.id);
    try {
      await usersApi.updateRole(u.id, newRole);
      setUsers(prev => prev.map(x => x.id === u.id ? { ...x, role: newRole as any } : x));
    } finally { setActionId(null); }
  };

  const deleteUser = async (u: User) => {
    if (!confirm(`წაშალოთ "${u.name}"?`)) return;
    setActionId(u.id);
    try {
      await usersApi.delete(u.id);
      setUsers(prev => prev.filter(x => x.id !== u.id));
    } finally { setActionId(null); }
  };

  return (
    <div className="p-8">
      <PageHeader title="მომხმარებლები" sub={`სულ ${total}`}
        action={
          <button onClick={() => exportCSV(users)}
            className="flex items-center gap-2 bg-elevated border border-border text-secondary text-sm font-bold px-4 py-2.5 rounded-xl hover:text-text transition-colors">
            ↓ CSV
          </button>
        }
      />

      <div className="flex flex-wrap gap-3 mb-5">
        <input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }}
          placeholder="ძიება სახელით, email-ით..."
          className="bg-surface border border-border rounded-xl px-4 py-2 text-text text-sm placeholder-muted focus:outline-none focus:border-primary w-64" />
        <div className="flex gap-2">
          {ROLES.map(r => (
            <button key={r} onClick={() => { setRole(r); setPage(1); }}
              className={`px-3 py-2 rounded-xl text-xs font-bold transition-all border ${
                role === r ? 'bg-primary border-primary text-white' : 'border-border text-secondary hover:border-primary/50 hover:text-text'}`}>
              {r === 'all' ? 'ყველა' : r === 'user' ? 'მომხ.' : r === 'restaurant_manager' ? 'მენეჯ.' : 'ადმინი'}
            </button>
          ))}
        </div>
      </div>

      <UserModal userId={selectedId} onClose={() => setSelectedId(null)} />

      <div className="bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border">
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">მომხმარებელი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">კონტაქტი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">როლი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">სტატუსი</th>
                <th className="text-left px-5 py-3 text-muted text-xs font-bold uppercase tracking-wider">რეგ.</th>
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
              ) : users.length === 0 ? (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-muted">მომხმარებელი არ მოიძებნა</td></tr>
              ) : users.map(u => (
                <tr key={u.id} className="hover:bg-elevated/50 transition-colors cursor-pointer"
                  onClick={() => setSelectedId(u.id)}>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-sm flex-shrink-0">
                        {u.name?.[0]?.toUpperCase() || '?'}
                      </div>
                      <span className="text-text font-semibold">{u.name}</span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="text-secondary text-xs">{u.email || '—'}</div>
                    <div className="text-muted text-xs">{u.phone || ''}</div>
                  </td>
                  <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                    <select value={u.role} disabled={actionId === u.id}
                      onChange={e => changeRole(u, e.target.value)}
                      className="bg-elevated border border-border rounded-lg px-2 py-1 text-xs text-text focus:outline-none focus:border-primary disabled:opacity-50">
                      <option value="user">მომხ.</option>
                      <option value="restaurant_manager">მენეჯ.</option>
                      <option value="admin">ადმინი</option>
                    </select>
                  </td>
                  <td className="px-5 py-4"><Badge value={u.status} /></td>
                  <td className="px-5 py-4 text-muted text-xs">
                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ka-GE') : '—'}
                  </td>
                  <td className="px-5 py-4" onClick={e => e.stopPropagation()}>
                    <div className="flex items-center justify-end gap-2">
                      <button onClick={() => toggleBlock(u)} disabled={actionId === u.id}
                        className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-colors disabled:opacity-50 ${
                          u.status === 'active' ? 'bg-error/15 text-error hover:bg-error/25' : 'bg-success/15 text-success hover:bg-success/25'}`}>
                        {u.status === 'active' ? '🔒' : '🔓'}
                      </button>
                      <button onClick={() => deleteUser(u)} disabled={actionId === u.id}
                        className="px-3 py-1.5 bg-error/10 text-error text-xs font-bold rounded-lg hover:bg-error/20 transition-colors disabled:opacity-50">🗑</button>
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
