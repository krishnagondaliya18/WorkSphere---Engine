import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  FolderKanban,
  CheckSquare,
  FileCheck2,
  AlertCircle,
  Users2,
  CalendarClock,
} from 'lucide-react';

const managerNavItems: NavItem[] = [
  { label: 'Project Dashboard', to: '/manager/dashboard', icon: FolderKanban },
  { label: 'Active Projects', to: '/manager/projects', section: 'Plan & assign', icon: FolderKanban },
  { label: 'Task Management', to: '/manager/tasks', icon: CheckSquare },
  { label: 'Review Work Reports', to: '/manager/work-reports', section: 'Review', icon: FileCheck2 },
  { label: 'Work Requests & Blockers', to: '/manager/requests', icon: AlertCircle },
  { label: 'Team Allocation', to: '/manager/team', section: 'Team', icon: Users2 },
  { label: 'Milestones & Deadlines', to: '/manager/schedules', icon: CalendarClock },
];

export const ManagerLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="Project Manager Portal"
      sidebarTitle="Manager Navigation"
      navItems={managerNavItems}
    />
  );
};
