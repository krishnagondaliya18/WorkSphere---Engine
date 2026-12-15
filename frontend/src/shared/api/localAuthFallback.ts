import axios from 'axios';
import type { ApiResponse, OrganizationMembership, UserProfile, UserRole } from './types';

const DEMO_ACCOUNTS_KEY = 'worksphere_demo_accounts';

export interface StoredDemoAccount {
  user: UserProfile;
  password: string;
  memberships: OrganizationMembership[];
}

export interface AuthSessionPayload {
  accessToken: string;
  user: UserProfile;
  memberships: OrganizationMembership[];
}

export function slugifyOrganization(name: string): string {
  const slug = name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return slug || 'workspace';
}

function generateId(): string {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `ws-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

const ROLE_PRIORITY: UserRole[] = [
  'ROLE_COMPANY_OWNER',
  'ROLE_HR_MANAGER',
  'ROLE_PROJECT_MANAGER',
  'ROLE_EMPLOYEE',
  'ROLE_CANDIDATE',
  'ROLE_PLATFORM_ADMIN',
];

export function resolvePrimaryRole(roles: string[] | undefined): UserRole {
  if (roles && roles.length > 0) {
    for (const candidate of ROLE_PRIORITY) {
      if (roles.includes(candidate)) {
        return candidate;
      }
    }
  }
  return 'ROLE_EMPLOYEE';
}

export function normalizeAuthSession(
  rawData: Record<string, unknown>,
  fallbackOrgName?: string
): AuthSessionPayload {
  const accessToken = String(rawData.accessToken || '');
  const rawUser = (rawData.user || {}) as Partial<UserProfile>;
  const userRoles = (Array.isArray(rawUser.roles) ? rawUser.roles : ['ROLE_COMPANY_OWNER']) as UserRole[];

  const user: UserProfile = {
    id: String(rawUser.id || generateId()),
    email: String(rawUser.email || ''),
    firstName: String(rawUser.firstName || 'Workspace'),
    lastName: String(rawUser.lastName || 'User'),
    activeOrganizationId: rawUser.activeOrganizationId,
    roles: userRoles,
  };

  let memberships: OrganizationMembership[] = [];

  if (Array.isArray(rawData.memberships) && rawData.memberships.length > 0) {
    memberships = rawData.memberships as OrganizationMembership[];
  } else if (rawData.organization && typeof rawData.organization === 'object') {
    const org = rawData.organization as { id?: string; name?: string; slug?: string };
    const orgName = org.name || fallbackOrgName || 'My Workspace';
    memberships = [
      {
        organizationId: String(org.id || generateId()),
        organizationName: orgName,
        slug: org.slug || slugifyOrganization(orgName),
        role: resolvePrimaryRole(userRoles),
        isActive: true,
      },
    ];
  } else if (userRoles.includes('ROLE_CANDIDATE') && !fallbackOrgName) {
    memberships = [];
  } else {
    const orgName = fallbackOrgName || 'Primary Workspace';
    memberships = [
      {
        organizationId: String(user.activeOrganizationId || generateId()),
        organizationName: orgName,
        slug: slugifyOrganization(orgName),
        role: resolvePrimaryRole(userRoles),
        isActive: true,
      },
    ];
  }

  return { accessToken, user, memberships };
}

export function isValidApiResponse(
  payload: unknown
): payload is ApiResponse<Record<string, unknown>> {
  return typeof payload === 'object' && payload !== null && 'success' in payload;
}

/**
 * Returns true only when no live backend API is reachable (e.g. static Vercel hosting,
 * proxy offline, or network/CORS failure) rather than a real backend validation/auth error.
 */
export function isBackendUnavailableError(err: unknown): boolean {
  if (!axios.isAxiosError(err)) {
    return false;
  }
  if (!err.response) {
    return true;
  }
  const status = err.response.status;
  if ([404, 405, 502, 503, 504].includes(status)) {
    return true;
  }
  if (typeof err.response.data === 'string') {
    const lower = err.response.data.toLowerCase();
    if (lower.includes('<!doctype html') || lower.includes('<html')) {
      return true;
    }
  }
  return false;
}

export function loadStoredAccounts(): StoredDemoAccount[] {
  try {
    const raw = localStorage.getItem(DEMO_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveStoredAccounts(accounts: StoredDemoAccount[]): void {
  localStorage.setItem(DEMO_ACCOUNTS_KEY, JSON.stringify(accounts));
}

export function upsertLocalUserAccount(params: {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  password: string;
  role: UserRole;
  organizationId?: string;
  organizationName?: string;
  replaceRole?: boolean;
}): void {
  const normalizedEmail = params.email.trim().toLowerCase();
  const accounts = loadStoredAccounts();
  const existingIdx = accounts.findIndex(
    (acc) => acc.user.email.toLowerCase() === normalizedEmail
  );

  const membership: OrganizationMembership | null =
    params.organizationId && params.organizationName
      ? {
          organizationId: params.organizationId,
          organizationName: params.organizationName,
          slug: slugifyOrganization(params.organizationName),
          role: params.role,
          isActive: true,
        }
      : null;

  if (existingIdx >= 0) {
    const existing = accounts[existingIdx];
    const updatedRoles = params.replaceRole
      ? [params.role]
      : Array.from(new Set([...existing.user.roles, params.role]));
    const updatedMemberships = membership
      ? [
          ...existing.memberships.filter(
            (m) => m.organizationId !== membership.organizationId
          ),
          membership,
        ]
      : existing.memberships;

    accounts[existingIdx] = {
      ...existing,
      password: params.password || existing.password,
      user: {
        ...existing.user,
        id: params.id || existing.user.id,
        firstName: params.firstName,
        lastName: params.lastName,
        activeOrganizationId: params.organizationId || existing.user.activeOrganizationId,
        roles: updatedRoles,
      },
      memberships: updatedMemberships,
    };
  } else {
    accounts.push({
      password: params.password,
      user: {
        id: params.id,
        email: normalizedEmail,
        firstName: params.firstName,
        lastName: params.lastName,
        activeOrganizationId: params.organizationId,
        roles: [params.role],
      },
      memberships: membership ? [membership] : [],
    });
  }

  saveStoredAccounts(accounts);
}

export function registerLocalWorkspace(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  organizationName: string;
}): AuthSessionPayload {
  const normalizedEmail = data.email.trim().toLowerCase();
  const accounts = loadStoredAccounts();

  if (accounts.some((acc) => acc.user.email.toLowerCase() === normalizedEmail)) {
    throw new Error(`An account with email ${normalizedEmail} already exists`);
  }

  const orgId = generateId();
  const orgName = data.organizationName.trim();
  const user: UserProfile = {
    id: generateId(),
    email: normalizedEmail,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    activeOrganizationId: orgId,
    roles: ['ROLE_COMPANY_OWNER'],
  };

  const memberships: OrganizationMembership[] = [
    {
      organizationId: orgId,
      organizationName: orgName,
      slug: slugifyOrganization(orgName),
      role: 'ROLE_COMPANY_OWNER',
      isActive: true,
    },
  ];

  accounts.push({
    user,
    password: data.password,
    memberships,
  });
  saveStoredAccounts(accounts);

  return {
    accessToken: `ws_local_${generateId()}`,
    user,
    memberships,
  };
}

export function registerLocalTeamMember(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  role: UserRole;
  organizationId: string;
  organizationName: string;
}): AuthSessionPayload {
  const normalizedEmail = data.email.trim().toLowerCase();
  const accounts = loadStoredAccounts();

  if (accounts.some((acc) => acc.user.email.toLowerCase() === normalizedEmail)) {
    throw new Error(`An account with email ${normalizedEmail} already exists. Please sign in.`);
  }

  const user: UserProfile = {
    id: generateId(),
    email: normalizedEmail,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    activeOrganizationId: data.organizationId,
    roles: [data.role],
  };

  const memberships: OrganizationMembership[] = [
    {
      organizationId: data.organizationId,
      organizationName: data.organizationName,
      slug: slugifyOrganization(data.organizationName),
      role: data.role,
      isActive: true,
    },
  ];

  accounts.push({
    user,
    password: data.password,
    memberships,
  });
  saveStoredAccounts(accounts);

  return {
    accessToken: `ws_local_${generateId()}`,
    user,
    memberships,
  };
}

export function registerLocalCandidate(data: {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}): AuthSessionPayload {
  const normalizedEmail = data.email.trim().toLowerCase();
  const accounts = loadStoredAccounts();

  if (accounts.some((acc) => acc.user.email.toLowerCase() === normalizedEmail)) {
    throw new Error(`An account with email ${normalizedEmail} already exists. Please sign in.`);
  }

  const user: UserProfile = {
    id: generateId(),
    email: normalizedEmail,
    firstName: data.firstName.trim(),
    lastName: data.lastName.trim(),
    roles: ['ROLE_CANDIDATE'],
  };

  accounts.push({
    user,
    password: data.password,
    memberships: [],
  });
  saveStoredAccounts(accounts);

  return {
    accessToken: `ws_local_${generateId()}`,
    user,
    memberships: [],
  };
}

export function loginLocalWorkspace(data: {
  email: string;
  password: string;
}): AuthSessionPayload {
  const normalizedEmail = data.email.trim().toLowerCase();
  const accounts = loadStoredAccounts();
  const match = accounts.find((acc) => acc.user.email.toLowerCase() === normalizedEmail);

  if (match) {
    if (match.password !== data.password) {
      throw new Error('Invalid email or password. Please try again.');
    }
    return {
      accessToken: `ws_local_${generateId()}`,
      user: match.user,
      memberships: match.memberships,
    };
  }

  const seeded = SEEDED_DEMO_USERS.find((u) => u.user.email === normalizedEmail);
  if (seeded && data.password === seeded.password) {
    return {
      accessToken: `ws_local_${generateId()}`,
      user: seeded.user,
      memberships: seeded.memberships,
    };
  }

  throw new Error('Invalid email or password. Please register an account or use a demo portal.');
}

export const SEEDED_DEMO_ORG_ID = 'org-acme-global-001';

export const SEEDED_DEMO_USERS: StoredDemoAccount[] = [
  {
    password: 'Password@123',
    user: {
      id: 'usr-owner-001',
      email: 'owner@worksphere.app',
      firstName: 'Krishna',
      lastName: 'Gondaliya',
      activeOrganizationId: SEEDED_DEMO_ORG_ID,
      roles: ['ROLE_COMPANY_OWNER'],
    },
    memberships: [
      {
        organizationId: SEEDED_DEMO_ORG_ID,
        organizationName: 'Acme Global Inc',
        slug: 'acme-global-inc',
        role: 'ROLE_COMPANY_OWNER',
        isActive: true,
      },
    ],
  },
  {
    password: 'Password@123',
    user: {
      id: 'usr-hr-002',
      email: 'hr@worksphere.app',
      firstName: 'Priya',
      lastName: 'Patel',
      activeOrganizationId: SEEDED_DEMO_ORG_ID,
      roles: ['ROLE_HR_MANAGER'],
    },
    memberships: [
      {
        organizationId: SEEDED_DEMO_ORG_ID,
        organizationName: 'Acme Global Inc',
        slug: 'acme-global-inc',
        role: 'ROLE_HR_MANAGER',
        isActive: true,
      },
    ],
  },
  {
    password: 'Password@123',
    user: {
      id: 'usr-pm-003',
      email: 'manager@worksphere.app',
      firstName: 'Rohan',
      lastName: 'Mehta',
      activeOrganizationId: SEEDED_DEMO_ORG_ID,
      roles: ['ROLE_PROJECT_MANAGER'],
    },
    memberships: [
      {
        organizationId: SEEDED_DEMO_ORG_ID,
        organizationName: 'Acme Global Inc',
        slug: 'acme-global-inc',
        role: 'ROLE_PROJECT_MANAGER',
        isActive: true,
      },
    ],
  },
  {
    password: 'Password@123',
    user: {
      id: 'usr-emp-004',
      email: 'employee@worksphere.app',
      firstName: 'Aarav',
      lastName: 'Shah',
      activeOrganizationId: SEEDED_DEMO_ORG_ID,
      roles: ['ROLE_EMPLOYEE'],
    },
    memberships: [
      {
        organizationId: SEEDED_DEMO_ORG_ID,
        organizationName: 'Acme Global Inc',
        slug: 'acme-global-inc',
        role: 'ROLE_EMPLOYEE',
        isActive: true,
      },
    ],
  },
  {
    password: 'Password@123',
    user: {
      id: 'usr-cand-005',
      email: 'student@worksphere.app',
      firstName: 'Neha',
      lastName: 'Desai',
      roles: ['ROLE_CANDIDATE'],
    },
    memberships: [],
  },
];
