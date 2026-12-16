import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  FileText,
  Calendar,
  Briefcase,
  UserCheck,
  MessageSquare,
  Newspaper,
  Users,
} from 'lucide-react';

const candidateNavItems: NavItem[] = [
  { label: 'My Applications', to: '/candidate/applications', icon: FileText, section: 'Jobs' },
  { label: 'Interviews', to: '/candidate/interviews', icon: Calendar },
  { label: 'Messages', to: '/candidate/messages', icon: MessageSquare },
  { label: 'Search Jobs', to: '/careers', icon: Briefcase },
  { label: 'My Profile & CV', to: '/candidate/profile', icon: UserCheck, section: 'Network' },
  { label: 'Feed', to: '/feed', icon: Newspaper },
  { label: 'Find People', to: '/profiles', icon: Users },
];

export const CandidateLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="My Jobs"
      sidebarTitle="Job Seeker"
      navItems={candidateNavItems}
    />
  );
};
