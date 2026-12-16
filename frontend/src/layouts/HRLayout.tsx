import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  Users,
  Building2,
  BadgeCheck,
  UserPlus,
  FileSpreadsheet,
  CalendarDays,
  Settings2,
} from 'lucide-react';

const hrNavItems: NavItem[] = [
  { label: 'HR Dashboard', to: '/hr/dashboard', icon: Users },
  { label: 'Employee Directory', to: '/hr/employees', section: 'People', icon: Users },
  { label: 'Departments', to: '/hr/departments', icon: Building2 },
  { label: 'Designations', to: '/hr/designations', icon: BadgeCheck },
  { label: 'Job Postings', to: '/hr/recruitment/jobs', section: 'Hiring', icon: UserPlus },
  { label: 'Candidate Pipeline', to: '/hr/recruitment/candidates', icon: FileSpreadsheet },
  { label: 'Talent Network (Profiles)', to: '/profiles', icon: Users },
  { label: 'Attendance & Leaves', to: '/hr/attendance', section: 'Operations', icon: CalendarDays },
  { label: 'HR Configuration', to: '/hr/settings', icon: Settings2 },
];

export const HRLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="HR Management Portal"
      sidebarTitle="HR Navigation"
      navItems={hrNavItems}
    />
  );
};
