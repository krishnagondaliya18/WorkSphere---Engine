import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  LayoutDashboard,
  Building,
  Users,
  Briefcase,
  FolderGit2,
  BarChart3,
  ShieldAlert,
  Settings,
} from 'lucide-react';

const ownerNavItems: NavItem[] = [
  { label: 'Executive Overview', to: '/owner/dashboard', icon: LayoutDashboard },
  { label: 'Company Profile', to: '/owner/organization', section: 'Company setup', icon: Building },
  { label: 'Departments & Teams', to: '/owner/departments', icon: Users },
  { label: 'Workforce Members', to: '/owner/members', icon: Briefcase },
  { label: 'Company Projects', to: '/owner/projects', section: 'Work', icon: FolderGit2 },
  { label: 'Analytics & KPIs', to: '/owner/analytics', section: 'Insights', icon: BarChart3 },
  { label: 'Audit Trail', to: '/owner/audit-logs', icon: ShieldAlert },
  { label: 'Workspace Settings', to: '/owner/settings', icon: Settings },
];

export const OwnerLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="Company Owner Portal"
      sidebarTitle="Owner Navigation"
      navItems={ownerNavItems}
    />
  );
};
