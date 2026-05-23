'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

const NAV = [
  { href: '/dashboard',                emoji: '▦',  label: 'Dashboard' },
  { href: '/dashboard/restaurants',    emoji: '🏠', label: 'რესტორნები' },
  { href: '/dashboard/bookings',       emoji: '📅', label: 'ჯავშნები' },
  { href: '/dashboard/users',          emoji: '👥', label: 'მომხმარებლები' },
  { href: '/dashboard/reviews',        emoji: '⭐', label: 'შეფასებები' },
  { href: '/dashboard/cuisines',       emoji: '🍽️', label: 'სამზარეულო' },
  { href: '/dashboard/notifications',  emoji: '🔔', label: 'შეტყობინებები' },
  { href: '/dashboard/mailing',        emoji: '✉️', label: 'Mailing' },
  { href: '/dashboard/home',           emoji: '🏡', label: 'Home Config' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>({});

  useEffect(() => {
    try { setUser(JSON.parse(localStorage.getItem('admin_user') || '{}')); } catch {}
  }, []);

  const logout = () => {
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin_user');
    router.push('/login');
  };

  return (
    <aside className="w-60 min-h-screen bg-surface border-r border-border flex flex-col flex-shrink-0 sticky top-0 h-screen">
      {/* Logo */}
      <div className="flex items-center gap-3 px-5 py-5 border-b border-border">
        <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/25 flex-shrink-0">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 11l19-9-9 19-2-8-8-2z" />
          </svg>
        </div>
        <div>
          <div className="text-sm font-black text-text leading-none">Admin Panel</div>
          <div className="text-xs text-muted leading-none mt-0.5">Restaurant System</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 px-3 space-y-0.5 overflow-y-auto">
        {NAV.map(({ href, emoji, label }) => {
          const active = pathname === href || (href !== '/dashboard' && pathname.startsWith(href));
          return (
            <Link key={href} href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                active ? 'bg-primaryL text-primary' : 'text-secondary hover:bg-elevated hover:text-text'}`}>
              <span className="text-base w-5 text-center leading-none">{emoji}</span>
              {label}
              {active && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </Link>
          );
        })}
      </nav>

      {/* User footer */}
      <div className="px-3 pb-4 pt-3 border-t border-border">
        <div className="flex items-center gap-3 px-3 py-2 mb-1 rounded-xl hover:bg-elevated transition-colors">
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white text-sm font-black flex-shrink-0">
            {user?.name?.[0]?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-text text-xs font-bold truncate">{user?.name || 'Admin'}</div>
            <div className="text-muted text-xs truncate">{user?.email || ''}</div>
          </div>
        </div>
        <button onClick={logout}
          className="w-full flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-semibold text-error hover:bg-error/10 transition-all">
          <span>→</span> გამოსვლა
        </button>
      </div>
    </aside>
  );
}
