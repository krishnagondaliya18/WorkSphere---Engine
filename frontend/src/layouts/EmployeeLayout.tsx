import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  Home,
  CheckCircle2,
  FileText,
  Send,
  UserCircle,
  BellRing,
} from 'lucide-react';

const employeeNavItems: NavItem[] = [
  { label: 'My Workspace', to: '/employee/dashboard', icon: Home },
  { label: 'Assigned Tasks', to: '/employee/tasks', section: 'Daily work', icon: CheckCircle2 },
  { label: 'Submit Daily Report', to: '/employee/submit-report', icon: FileText },
  { label: 'Report History', to: '/employee/reports', icon: FileText },
  { label: 'Work Requests & Blockers', to: '/employee/requests', section: 'Me', icon: Send },
  { label: 'My Profile & Details', to: '/employee/profile', icon: UserCircle },
  { label: 'Notification Center', to: '/employee/notifications', icon: BellRing },
];

export const EmployeeLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="Employee Workspace"
      sidebarTitle="Employee Portal"
      navItems={employeeNavItems}
    />
  );
};
