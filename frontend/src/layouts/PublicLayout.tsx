import React, { useState } from 'react';
import { Outlet, Link } from 'react-router-dom';
import { Layers, Menu, X } from 'lucide-react';

export const PublicLayout: React.FC = () => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 overflow-x-hidden">
      {/* Public Header */}
      <header className="border-b border-slate-200 bg-white/90 backdrop-blur-md sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="flex items-center space-x-2.5 shrink-0"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-teal-700 to-teal-500 flex items-center justify-center text-white font-bold text-lg shadow">
              W
            </div>
            <span className="font-extrabold text-xl tracking-tight text-slate-900">WorkSphere</span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-6">
            <Link to="/careers" className="text-sm font-medium text-slate-600 hover:text-teal-600 transition-colors">
              Careers Portal
            </Link>
            <Link to="/profiles" className="text-sm font-medium text-slate-600 hover:text-teal-600 transition-colors">
              Talent Network
            </Link>
            <Link to="/login" className="text-sm font-medium text-slate-700 hover:text-slate-900 transition-colors">
              Sign In
            </Link>
            <Link
              to="/register"
              className="text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-lg shadow-sm transition-all hover:shadow"
            >
              Start Free Trial
            </Link>
          </nav>

          {/* Mobile Menu Button */}
          <div className="flex items-center space-x-2 md:hidden">
            <Link
              to="/login"
              className="text-xs font-semibold text-teal-700 bg-teal-50 border border-teal-200 px-3 py-1.5 rounded-lg"
            >
              Sign In
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileMenuOpen}
              className="p-2 rounded-lg text-slate-600 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2 shadow-lg">
            <Link
              to="/careers"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Careers Portal
            </Link>
            <Link
              to="/profiles"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Talent Network (Profiles)
            </Link>
            <Link
              to="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sign In to Organization
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="block text-center text-sm font-semibold bg-teal-600 hover:bg-teal-700 text-white px-4 py-2.5 rounded-lg shadow-sm"
            >
              Start Free Trial
            </Link>
          </nav>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <Outlet />
      </main>

      {/* Public Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 sm:py-12 border-t border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row justify-between items-center text-center sm:text-left gap-4 sm:gap-6">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <Layers className="w-5 h-5 text-teal-400 shrink-0" />
            <span className="font-semibold text-slate-200 text-sm">WorkSphere</span>
            <span className="text-xs text-slate-500 hidden sm:inline">| Unified Workforce &amp; Operations Platform</span>
          </div>
          <div className="text-xs text-slate-500">
            &copy; {new Date().getFullYear()} WorkSphere Inc. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};
