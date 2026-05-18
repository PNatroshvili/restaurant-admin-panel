'use client';

import { useEffect, useState } from 'react';
import { statsApi, restaurantsApi, bookingsApi } from '@/lib/api';
import StatCard from '@/components/StatCard';
import Badge from '@/components/Badge';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, CartesianGrid } from 'recharts';

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [chart, setChart] = useState<any[]>([]);
  const [topRestaurants, setTopRestaurants] = useState<any[]>([]);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [pendingRestaurants, setPendingRestaurants] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.allSettled([
      statsApi.overview().then(r => setStats(r.data)),
      statsApi.bookingsChart().then(r => setChart(Array.isArray(r.data) ? r.data : [])),
      statsApi.topRestaurants().then(r => setTopRestaurants(Array.isArray(r.data) ? r.data : [])),
      bookingsApi.getAll({ limit: 6 }).then(r => {
        const d = r.data; setRecentBookings(Array.isArray(d) ? d.slice(0,6) : (d?.data||[]).slice(0,6));
      }),
      restaurantsApi.getAll({ status: 'pending', limit: 5 }).then(r => {
        const d = r.data; setPendingRestaurants(Array.isArray(d) ? d.slice(0,5) : (d?.data||[]).slice(0,5));
      }),
    ]).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8 space-y-6">
      <div>
        <h1 className="text-2xl font-black text-text">Dashboard</h1>
        <p className="text-secondary text-sm mt-1">მოგესალმებით — აქ არის ყველაფრის მიმოხილვა</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="რესტორნები" value={stats?.totalRestaurants ?? '—'} icon="🏠" color="#00B67A"
          sub={stats?.pendingRestaurants ? `${stats.pendingRestaurants} მოლოდინში` : undefined} />
        <StatCard label="ჯავშნები" value={stats?.totalBookings ?? '—'} icon="📅" color="#3B82F6"
          sub={stats?.todayBookings != null ? `${stats.todayBookings} დღეს` : undefined} />
        <StatCard label="მომხმარებლები" value={stats?.totalUsers ?? '—'} icon="👥" color="#8B5CF6" />
        <StatCard label="შეფასებები" value={stats?.totalReviews ?? '—'} icon="⭐" color="#F59E0B"
          sub={stats?.pendingReviews ? `${stats.pendingReviews} მოლოდინში` : undefined} />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Bookings chart */}
        <div className="lg:col-span-2 bg-surface border border-border rounded-2xl p-5">
          <h2 className="font-bold text-text text-sm mb-4">ჯავშნები — ბოლო 30 დღე</h2>
          {chart.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted text-sm">
              {loading ? 'იტვირთება...' : 'მონაცემი არ არის'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chart}>
                <defs>
                  <linearGradient id="cg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00B67A" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#00B67A" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="date" tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} axisLine={false}
                  tickFormatter={v => v?.slice(5)} />
                <YAxis tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} axisLine={false} width={24} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1F2937', borderRadius: 8, color: '#F9FAFB', fontSize: 12 }} />
                <Area type="monotone" dataKey="count" stroke="#00B67A" strokeWidth={2} fill="url(#cg)" />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* Top restaurants */}
        <div className="bg-surface border border-border rounded-2xl p-5">
          <h2 className="font-bold text-text text-sm mb-4">Top რესტორნები</h2>
          {topRestaurants.length === 0 ? (
            <div className="h-48 flex items-center justify-center text-muted text-sm">
              {loading ? 'იტვირთება...' : 'მონაცემი არ არის'}
            </div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={topRestaurants} layout="vertical">
                <XAxis type="number" tick={{ fill: '#6B7280', fontSize: 11 }} tickLine={false} axisLine={false} />
                <YAxis type="category" dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 11 }} tickLine={false} axisLine={false} width={80} />
                <Tooltip contentStyle={{ backgroundColor: '#111827', border: '1px solid #1F2937', borderRadius: 8, color: '#F9FAFB', fontSize: 12 }} />
                <Bar dataKey="bookings" fill="#00B67A" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Bottom tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending restaurants */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-text text-sm">მოლოდინში რესტორნები</h2>
            <a href="/dashboard/restaurants?status=pending" className="text-primary text-xs font-semibold hover:underline">ყველა →</a>
          </div>
          {pendingRestaurants.length === 0 ? (
            <div className="px-5 py-8 text-center text-muted text-sm">{loading ? 'იტვირთება...' : 'მოლოდინში რესტორნი არ არის'}</div>
          ) : (
            <div className="divide-y divide-border">
              {pendingRestaurants.map((r: any) => (
                <div key={r.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-text text-sm font-semibold truncate">{r.name}</div>
                    <div className="text-muted text-xs truncate">{r.address}</div>
                  </div>
                  <Badge value={r.status} />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent bookings */}
        <div className="bg-surface border border-border rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-text text-sm">ბოლო ჯავშნები</h2>
            <a href="/dashboard/bookings" className="text-primary text-xs font-semibold hover:underline">ყველა →</a>
          </div>
          {recentBookings.length === 0 ? (
            <div className="px-5 py-8 text-center text-muted text-sm">{loading ? 'იტვირთება...' : 'ჯავშანი არ არის'}</div>
          ) : (
            <div className="divide-y divide-border">
              {recentBookings.map((b: any) => (
                <div key={b.id} className="px-5 py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-text text-sm font-semibold truncate">{b.restaurant?.name || 'რესტორანი'}</div>
                    <div className="text-muted text-xs">{b.user?.name} · {b.date} {b.time}</div>
                  </div>
                  <Badge value={b.status} />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
