import React, { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Home, Users, Briefcase, MessageSquare, Bell, Search, LayoutDashboard } from 'lucide-react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { useSocial } from '@/shared/social/socialStore';
import { Avatar } from '@/shared/components/ui/Avatar';
import { homePathFor } from '@/shared/utils/homePath';

export const AppLayout: React.FC = () => {
  const { user, activeOrganization, logout } = useAuth();
  const { state, markAllNotificationsRead } = useWorkspace();
  const { me, requests, mySettings } = useSocial();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const [panel, setPanel] = useState<'bell' | 'me' | null>(null);
  const [q, setQ] = useState('');

  const notes = mySettings.jobAlerts ? state.notifications.filter((n) => n.recipientUserId === user?.id) : [];
  const unread = notes.filter((n) => !n.read).length;
  const invites = requests.filter(([, to]) => to === me?.email).length;
  const tabs = [
    { to: user ? '/feed' : '/', label: 'Home', icon: Home, badge: 0 },
    { to: '/network', label: 'Network', icon: Users, badge: invites },
    { to: '/careers', label: 'Jobs', icon: Briefcase, badge: 0 },
    { to: '/messages', label: 'Chat', icon: MessageSquare, badge: 0 },
    ...(user ? [{ to: homePathFor(user, activeOrganization), label: 'Dashboard', icon: LayoutDashboard, badge: 0 }] : []),
  ];

  const tab = (t: (typeof tabs)[number]) => (
    <NavLink key={t.label} to={t.to} end={t.to === '/'} onClick={() => setPanel(null)}
      className={({ isActive }) => `relative flex flex-col items-center gap-0.5 px-2 sm:px-3 py-1.5 text-[11px] font-semibold border-b-2 ${isActive ? 'text-teal-700 border-teal-600' : 'text-slate-500 border-transparent hover:text-slate-800'}`}>
      <t.icon className="w-5 h-5" />
      {t.label}
      {t.badge > 0 && <span className="absolute top-0 right-1 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center">{t.badge}</span>}
    </NavLink>
  );

  return (
    <div className="min-h-screen bg-slate-100/70 text-slate-800 overflow-x-hidden">
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-3 sm:px-4 h-14 flex items-center gap-3">
          <Link to="/" aria-label="WorkSphere home" className="w-9 h-9 shrink-0 rounded-xl bg-gradient-to-tr from-teal-700 to-violet-500 text-white font-extrabold flex items-center justify-center">W</Link>
          <form className="flex-1 min-w-0 max-w-xs relative" onSubmit={(e) => { e.preventDefault(); navigate(`/network?q=${encodeURIComponent(q.trim())}`); }}>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search people" placeholder="Search people, skills" className="w-full pl-9 pr-3 py-2 text-sm rounded-full bg-slate-100 outline-none focus:ring-2 focus:ring-teal-500" />
          </form>
          <nav className="hidden md:flex items-center ml-auto">{tabs.map(tab)}</nav>
          {user ? (
            <div className="relative flex items-center gap-2 ml-auto md:ml-0">
              <button type="button" aria-label="Notifications" onClick={() => { setPanel(panel === 'bell' ? null : 'bell'); markAllNotificationsRead(user.id); }} className="relative p-2 rounded-full hover:bg-slate-100">
                <Bell className="w-5 h-5 text-slate-600" />
                {unread > 0 && <span className="absolute top-0 right-0 min-w-4 h-4 px-1 rounded-full bg-rose-500 text-white text-[10px] flex items-center justify-center">{unread}</span>}
              </button>
              <button type="button" aria-label="Account menu" onClick={() => setPanel(panel === 'me' ? null : 'me')}><Avatar person={me} size="sm" /></button>
              {panel && (
                <div className="absolute right-0 top-12 w-72 max-w-[90vw] bg-white rounded-2xl border border-slate-200 shadow-xl p-2 z-50">
                  {panel === 'me' ? (
                    <>
                      <p className="px-3 py-2 text-sm font-bold">{me?.firstName} {me?.lastName}<span className="block text-xs font-normal text-slate-500">{user.email}</span></p>
                      {[[`/in/${me?.email}`, 'View profile'], ['/settings', 'Settings'], [homePathFor(user, activeOrganization), 'My dashboard']].map(([to, label]) => (
                        <Link key={label} to={to} onClick={() => setPanel(null)} className="block px-3 py-2 text-sm rounded-lg hover:bg-slate-100">{label}</Link>
                      ))}
                      <button type="button" onClick={() => { logout(); setPanel(null); navigate('/'); }} className="w-full text-left px-3 py-2 text-sm rounded-lg text-rose-600 hover:bg-rose-50">Sign out</button>
                    </>
                  ) : notes.length === 0 ? (
                    <p className="p-4 text-sm text-slate-500 text-center">No notifications yet.</p>
                  ) : (
                    notes.slice(0, 6).map((n) => (
                      <Link key={n.id} to={n.link || '/feed'} onClick={() => setPanel(null)} className="block px-3 py-2 rounded-lg hover:bg-slate-100">
                        <span className="block text-xs font-bold">{n.title}</span>
                        <span className="block text-xs text-slate-500">{n.message}</span>
                      </Link>
                    ))
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 ml-auto md:ml-3 shrink-0">
              <Link to="/login" className="text-sm font-semibold px-2 py-1.5">Sign in</Link>
              <Link to="/register" className="text-sm font-bold bg-teal-600 text-white rounded-full px-4 py-1.5">Join</Link>
            </div>
          )}
        </div>
      </header>

      <main key={pathname} className="page-enter pb-20 md:pb-8" onClick={() => panel && setPanel(null)}>
        <Outlet />
      </main>

      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-slate-200 flex justify-around">{tabs.map(tab)}</nav>
    </div>
  );
};
