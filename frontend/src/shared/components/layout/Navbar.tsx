import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { Building2, LogOut, User, Bell, ChevronDown, Menu, CheckCheck } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';

interface NavbarProps {
  portalTitle: string;
  onMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ portalTitle, onMenuToggle }) => {
  const { user, memberships, activeOrganization, switchOrganization, logout } = useAuth();
  const { state, markNotificationRead, markAllNotificationsRead } = useWorkspace();
  const navigate = useNavigate();

  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const orgMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);

  const userNotifications = state.notifications.filter(
    (n) => n.recipientUserId === user?.id
  );
  const unreadCount = userNotifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (orgMenuRef.current && !orgMenuRef.current.contains(event.target as Node)) {
        setOrgMenuOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(event.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white/85 backdrop-blur border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 gap-2">
      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
        {onMenuToggle && (
          <button
            type="button"
            onClick={onMenuToggle}
            aria-label="Open navigation menu"
            className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <Link to="/" className="flex items-center space-x-2 shrink-0">
          <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-teal-600 flex items-center justify-center text-white font-bold text-base sm:text-lg shadow-sm">
            W
          </div>
          <span className="font-bold text-base sm:text-xl text-slate-800 tracking-tight">
            WorkSphere
          </span>
        </Link>

        <span className="text-slate-300 hidden md:inline">/</span>
        <span className="hidden sm:inline-block text-xs sm:text-sm font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-md border border-teal-200 truncate max-w-[160px] md:max-w-none">
          {portalTitle}
        </span>
      </div>

      <div className="flex items-center space-x-1.5 sm:space-x-4 shrink-0">
        {(activeOrganization?.role === 'ROLE_COMPANY_OWNER' ||
          user?.roles.includes('ROLE_COMPANY_OWNER')) && (
          <div className="hidden xl:flex items-center space-x-1 bg-slate-100 p-1 rounded-lg text-[11px] font-semibold">
            <Link
              to="/owner/dashboard"
              className="px-2 py-1 rounded hover:bg-white text-slate-700 transition-colors"
            >
              Owner
            </Link>
            <Link
              to="/hr/dashboard"
              className="px-2 py-1 rounded hover:bg-white text-slate-700 transition-colors"
            >
              HR
            </Link>
            <Link
              to="/manager/dashboard"
              className="px-2 py-1 rounded hover:bg-white text-slate-700 transition-colors"
            >
              Manager
            </Link>
            <Link
              to="/employee/dashboard"
              className="px-2 py-1 rounded hover:bg-white text-slate-700 transition-colors"
            >
              Employee
            </Link>
          </div>
        )}

        <Link
          to="/feed"
          className="hidden md:inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
        >
          Feed
        </Link>
        <Link
          to="/careers"
          className="hidden md:inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
        >
          Careers Site
        </Link>
        <Link
          to="/profiles"
          className="hidden md:inline-flex items-center px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:text-teal-700 hover:bg-teal-50 rounded-md transition-colors"
        >
          Talent Profiles
        </Link>

        {/* Organization Switcher */}
        {memberships && memberships.length > 0 && (
          <div className="relative" ref={orgMenuRef}>
            <button
              type="button"
              onClick={() => setOrgMenuOpen((prev) => !prev)}
              aria-expanded={orgMenuOpen}
              className="flex items-center space-x-1.5 sm:space-x-2 px-2 sm:px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors"
            >
              <Building2 className="w-4 h-4 text-slate-500 shrink-0" />
              <span className="max-w-[80px] sm:max-w-[140px] truncate hidden sm:inline">
                {activeOrganization ? activeOrganization.organizationName : 'Select Company'}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            </button>
            {orgMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-60 bg-white border border-slate-200 rounded-lg shadow-lg z-50 py-1">
                <div className="px-3 py-1.5 text-xs font-semibold text-slate-400 border-b border-slate-100">
                  Switch Organization
                </div>
                {memberships.map((m) => (
                  <button
                    key={m.organizationId}
                    type="button"
                    onClick={() => {
                      switchOrganization(m.organizationId);
                      setOrgMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 text-xs flex items-center justify-between gap-2 hover:bg-slate-50 ${
                      activeOrganization?.organizationId === m.organizationId
                        ? 'bg-teal-50 text-teal-800 font-semibold'
                        : 'text-slate-700'
                    }`}
                  >
                    <span className="truncate">{m.organizationName}</span>
                    <span className="text-[10px] text-slate-400 uppercase shrink-0">
                      {m.role.replace('ROLE_', '')}
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Interactive Notifications Bell */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((prev) => !prev)}
            aria-label="View notifications"
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors relative"
          >
            <Bell className="w-5 h-5" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-teal-600 text-white text-[10px] font-bold rounded-full flex items-center justify-center">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
              <div className="px-4 py-2.5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <span className="text-xs font-bold text-slate-700">
                  Notifications ({unreadCount} unread)
                </span>
                {user && unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={() => markAllNotificationsRead(user.id)}
                    className="text-[11px] font-semibold text-teal-600 hover:text-teal-700 inline-flex items-center space-x-1"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    <span>Mark all read</span>
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                {userNotifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No notifications yet.
                  </div>
                ) : (
                  userNotifications.slice(0, 8).map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markNotificationRead(n.id);
                        setNotifOpen(false);
                        if (n.link) navigate(n.link);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                        !n.read ? 'bg-teal-50/40' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-teal-600 shrink-0" />}
                      </div>
                      <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">{n.message}</p>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* User Info & Logout */}
        <div className="flex items-center space-x-2 sm:space-x-3 border-l border-slate-200 pl-2 sm:pl-4">
          <div className="flex items-center space-x-2 text-sm text-slate-700">
            <div className="w-8 h-8 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium shrink-0">
              {user?.firstName ? user.firstName[0].toUpperCase() : <User className="w-4 h-4" />}
            </div>
            <div className="hidden md:block text-left">
              <div className="text-xs font-semibold leading-tight text-slate-800">
                {user ? `${user.firstName} ${user.lastName}` : 'Guest User'}
              </div>
              <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{user?.email}</div>
            </div>
          </div>
          <button
            type="button"
            onClick={logout}
            className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
            title="Logout"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
};
