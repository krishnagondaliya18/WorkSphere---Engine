import React from 'react';
import { PortalLayout } from '@/layouts/PortalLayout';
import type { NavItem } from '@/shared/components/layout/Sidebar';
import {
  ShieldAlert,
  Server,
  Layers,
  Database,
  Activity,
  KeyRound,
} from 'lucide-react';

const platformAdminNavItems: NavItem[] = [
  { label: 'Platform Overview', to: '/admin/dashboard', icon: ShieldAlert },
  { label: 'Tenant Organizations', to: '/admin/organizations', icon: Layers },
  { label: 'Microservice Topology', to: '/admin/services', icon: Server },
  { label: 'Kafka Event Mesh', to: '/admin/kafka', icon: Activity },
  { label: 'Database Shards & Health', to: '/admin/databases', icon: Database },
  { label: 'Global Audit Trail', to: '/admin/audit', icon: KeyRound },
];

export const PlatformAdminLayout: React.FC = () => {
  return (
    <PortalLayout
      portalTitle="Platform Super-Admin"
      sidebarTitle="Platform Administration"
      navItems={platformAdminNavItems}
    />
  );
};
