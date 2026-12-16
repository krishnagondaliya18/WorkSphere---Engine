import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import { Briefcase, Users, Newspaper, Search } from 'lucide-react';

const items: NavItem[] = [
  { label: 'Job Posts', to: '/recruiter/jobs', icon: Briefcase, section: 'Hiring' },
  { label: 'Applicants', to: '/recruiter/applicants', icon: Users },
  { label: 'Feed', to: '/feed', icon: Newspaper, section: 'Network' },
  { label: 'Find People', to: '/profiles', icon: Search },
];

export const RecruiterLayout: React.FC = () => (
  <PortalLayout portalTitle="Recruiter" sidebarTitle="Recruiter" navItems={items} />
);
