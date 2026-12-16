import type { OrganizationMembership, UserProfile } from '@/shared/api/types';

/** Where "My Work" takes a signed-in user, based on their role. */
export function homePathFor(user: UserProfile | null, org: OrganizationMembership | null): string {
  if (!user) return '/login';
  const roles: string[] = [...user.roles, org?.role || ''];
  if (roles.includes('ROLE_HR_MANAGER') || roles.includes('ROLE_COMPANY_OWNER')) return '/recruiter/jobs';
  if (roles.includes('ROLE_CANDIDATE')) return '/candidate/applications';
  return '/feed';
}
