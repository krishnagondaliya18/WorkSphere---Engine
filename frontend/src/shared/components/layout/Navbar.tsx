import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { Building2, LogOut, User, Bell, ChevronDown, Menu } from 'lucide-react';
import { Link } from 'react-router-dom';

interface NavbarProps {
  portalTitle: string;
  onMenuToggle?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ portalTitle, onMenuToggle }) => {
  const { user, memberships, activeOrganization, switchOrganization, logout } = useAuth();
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const orgMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (orgMenuRef.current && !orgMenuRef.current.contains(event.target as Node)) {
        setOrgMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <header className="h-16 bg-white border-b border-slate-200 px-3 sm:px-6 flex items-center justify-between sticky top-0 z-30 gap-2">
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
        {/* Organization / Tenant Switcher (Click-friendly on mobile & desktop) */}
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

        {/* Notifications Icon */}
        <button
          type="button"
          aria-label="View notifications"
          className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors relative"
        >
          <Bell className="w-5 h-5" />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-teal-600 rounded-full" />
        </button>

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
