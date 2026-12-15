import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  FileText,
  Calendar,
  Briefcase,
  UserCheck,
  MessageSquare,
} from 'lucide-react';

const candidateNavItems: NavItem[] = [
  { label: 'My Applications', to: '/candidate/applications', icon: FileText },
  { label: 'Interview Schedule', to: '/candidate/interviews', icon: Calendar },
  { label: 'HR Messages', to: '/candidate/messages', icon: MessageSquare },
  { label: 'Explore Job Openings', to: '/careers', icon: Briefcase },
  { label: 'Candidate Profile & CV', to: '/candidate/profile', icon: UserCheck },
];

export const CandidateLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="Candidate Portal"
      sidebarTitle="Applicant Portal"
      navItems={candidateNavItems}
    />
  );
};
