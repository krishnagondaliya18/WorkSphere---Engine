import type { OrganizationMembership, UserProfile } from '@/shared/api/types';

/** Where "My Work" takes a signed-in user, based on their role. */
export function homePathFor(user: UserProfile | null, org: OrganizationMembership | null): string {
  if (!user) return '/login';
  switch (org?.role) {
    case 'ROLE_COMPANY_OWNER': return '/owner/dashboard';
    case 'ROLE_HR_MANAGER': return '/hr/dashboard';
    case 'ROLE_PROJECT_MANAGER': return '/manager/dashboard';
    case 'ROLE_EMPLOYEE': return '/employee/dashboard';
  }
  if (user.roles.includes('ROLE_PLATFORM_ADMIN')) return '/admin/dashboard';
  if (user.roles.includes('ROLE_CANDIDATE')) return '/candidate/applications';
  return '/select-organization';
}
