import React, { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Navbar } from '@/shared/components/layout/Navbar';
import { Sidebar, type NavItem } from '@/shared/components/layout/Sidebar';

interface PortalLayoutProps {
  portalTitle: string;
  sidebarTitle: string;
  navItems: NavItem[];
}

export const PortalLayout: React.FC<PortalLayoutProps> = ({
  portalTitle,
  sidebarTitle,
  navItems,
}) => {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 overflow-x-hidden">
      <Navbar
        portalTitle={portalTitle}
        onMenuToggle={() => setMobileSidebarOpen((prev) => !prev)}
      />
      <div className="flex flex-1 min-w-0">
        <Sidebar
          title={sidebarTitle}
          items={navItems}
          isOpen={mobileSidebarOpen}
          onClose={() => setMobileSidebarOpen(false)}
        />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            <div key={pathname} className="page-enter max-w-7xl mx-auto">
            <Outlet />
          </div>
          </div>
        </main>
      </div>
    </div>
  );
};
