import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { OwnerLayout } from '@/layouts/OwnerLayout';
import { HRLayout } from '@/layouts/HRLayout';
import { ManagerLayout } from '@/layouts/ManagerLayout';
import { EmployeeLayout } from '@/layouts/EmployeeLayout';
import { CandidateLayout } from '@/layouts/CandidateLayout';
import { PlatformAdminLayout } from '@/layouts/PlatformAdminLayout';

// Guards
import { ProtectedRoute } from '@/shared/components/guard/ProtectedRoute';
import { RoleGuard } from '@/shared/components/guard/RoleGuard';

// Public & Auth Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { CareersPage } from '@/pages/public/CareersPage';
import { ProfilesPage } from '@/pages/public/ProfilesPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { SelectOrganizationPage } from '@/pages/auth/SelectOrganizationPage';

import { FeedPage } from '@/pages/feed/FeedPage';

// Owner Pages
import { OwnerDashboardPage } from '@/pages/owner/OwnerDashboardPage';
import {
  OwnerOrganizationPage,
  OwnerDepartmentsPage,
  OwnerMembersPage,
  OwnerProjectsPage,
  OwnerAnalyticsPage,
  OwnerAuditLogsPage,
  OwnerSettingsPage,
} from '@/pages/owner/OwnerWorkspacePages';

// HR Pages
import { HRDashboardPage } from '@/pages/hr/HRDashboardPage';
import {
  HREmployeesPage,
  HRDepartmentsPage,
  HRDesignationsPage,
  HRJobsPage,
  HRCandidatesPage,
  HRAttendancePage,
  HRSettingsPage,
} from '@/pages/hr/HRWorkspacePages';

// Manager (Senior) Pages
import { ManagerDashboardPage } from '@/pages/manager/ManagerDashboardPage';
import {
  ManagerProjectsPage,
  ManagerTasksPage,
  ManagerWorkReportsPage,
  ManagerRequestsPage,
  ManagerTeamPage,
  ManagerSchedulesPage,
} from '@/pages/manager/ManagerWorkspacePages';

// Employee (Junior) Pages
import { EmployeeDashboardPage } from '@/pages/employee/EmployeeDashboardPage';
import {
  EmployeeTasksPage,
  EmployeeSubmitReportPage,
  EmployeeReportsHistoryPage,
  EmployeeRequestsPage,
  EmployeeProfilePage,
  EmployeeNotificationsPage,
} from '@/pages/employee/EmployeeWorkspacePages';

// Candidate / Student Pages
import { CandidatePortalPage } from '@/pages/candidate/CandidatePortalPage';
import {
  CandidateInterviewsPage,
  CandidateMessagesPage,
  CandidateProfilePage,
} from '@/pages/candidate/CandidateWorkspacePages';

// Admin Page
import { PlatformAdminDashboardPage } from '@/pages/admin/PlatformAdminDashboardPage';

export const router = createBrowserRouter([
  // Public Routes
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'feed', element: <FeedPage /> },
      { path: 'careers', element: <CareersPage /> },
      { path: 'profiles', element: <ProfilesPage /> },
      { path: '404', element: <NotFoundPage /> },
    ],
  },

  // Auth Routes
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
      {
        path: 'select-organization',
        element: (
          <ProtectedRoute>
            <SelectOrganizationPage />
          </ProtectedRoute>
        ),
      },
    ],
  },

  // Company Owner Routes
  {
    path: '/owner',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['ROLE_COMPANY_OWNER', 'ROLE_PLATFORM_ADMIN']}>
          <OwnerLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/owner/dashboard" replace /> },
      { path: 'dashboard', element: <OwnerDashboardPage /> },
      { path: 'organization', element: <OwnerOrganizationPage /> },
      { path: 'departments', element: <OwnerDepartmentsPage /> },
      { path: 'members', element: <OwnerMembersPage /> },
      { path: 'projects', element: <OwnerProjectsPage /> },
      { path: 'analytics', element: <OwnerAnalyticsPage /> },
      { path: 'audit-logs', element: <OwnerAuditLogsPage /> },
      { path: 'settings', element: <OwnerSettingsPage /> },
    ],
  },

  // HR Manager Routes
  {
    path: '/hr',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['ROLE_HR_MANAGER', 'ROLE_COMPANY_OWNER', 'ROLE_PLATFORM_ADMIN']}>
          <HRLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/hr/dashboard" replace /> },
      { path: 'dashboard', element: <HRDashboardPage /> },
      { path: 'employees', element: <HREmployeesPage /> },
      { path: 'departments', element: <HRDepartmentsPage /> },
      { path: 'designations', element: <HRDesignationsPage /> },
      { path: 'recruitment/jobs', element: <HRJobsPage /> },
      { path: 'recruitment/candidates', element: <HRCandidatesPage /> },
      { path: 'attendance', element: <HRAttendancePage /> },
      { path: 'settings', element: <HRSettingsPage /> },
    ],
  },

  // Project Manager (Senior) Routes
  {
    path: '/manager',
    element: (
      <ProtectedRoute>
        <RoleGuard
          allowedRoles={['ROLE_PROJECT_MANAGER', 'ROLE_COMPANY_OWNER', 'ROLE_PLATFORM_ADMIN']}
        >
          <ManagerLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/manager/dashboard" replace /> },
      { path: 'dashboard', element: <ManagerDashboardPage /> },
      { path: 'projects', element: <ManagerProjectsPage /> },
      { path: 'tasks', element: <ManagerTasksPage /> },
      { path: 'work-reports', element: <ManagerWorkReportsPage /> },
      { path: 'requests', element: <ManagerRequestsPage /> },
      { path: 'team', element: <ManagerTeamPage /> },
      { path: 'schedules', element: <ManagerSchedulesPage /> },
    ],
  },

  // Employee (Junior) Workspace Routes
  {
    path: '/employee',
    element: (
      <ProtectedRoute>
        <RoleGuard
          allowedRoles={[
            'ROLE_EMPLOYEE',
            'ROLE_PROJECT_MANAGER',
            'ROLE_HR_MANAGER',
            'ROLE_COMPANY_OWNER',
            'ROLE_PLATFORM_ADMIN',
          ]}
        >
          <EmployeeLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/employee/dashboard" replace /> },
      { path: 'dashboard', element: <EmployeeDashboardPage /> },
      { path: 'tasks', element: <EmployeeTasksPage /> },
      { path: 'submit-report', element: <EmployeeSubmitReportPage /> },
      { path: 'reports', element: <EmployeeReportsHistoryPage /> },
      { path: 'requests', element: <EmployeeRequestsPage /> },
      { path: 'profile', element: <EmployeeProfilePage /> },
      { path: 'notifications', element: <EmployeeNotificationsPage /> },
    ],
  },

  // Candidate / Student Portal Routes
  {
    path: '/candidate',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['ROLE_CANDIDATE', 'ROLE_PLATFORM_ADMIN']}>
          <CandidateLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/candidate/applications" replace /> },
      { path: 'applications', element: <CandidatePortalPage /> },
      { path: 'interviews', element: <CandidateInterviewsPage /> },
      { path: 'messages', element: <CandidateMessagesPage /> },
      { path: 'profile', element: <CandidateProfilePage /> },
    ],
  },

  // Platform Admin Routes
  {
    path: '/admin',
    element: (
      <ProtectedRoute>
        <RoleGuard allowedRoles={['ROLE_PLATFORM_ADMIN']}>
          <PlatformAdminLayout />
        </RoleGuard>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <Navigate to="/admin/dashboard" replace /> },
      { path: 'dashboard', element: <PlatformAdminDashboardPage /> },
      { path: 'organizations', element: <PlatformAdminDashboardPage /> },
      { path: 'services', element: <PlatformAdminDashboardPage /> },
      { path: 'kafka', element: <PlatformAdminDashboardPage /> },
      { path: 'databases', element: <PlatformAdminDashboardPage /> },
      { path: 'audit', element: <PlatformAdminDashboardPage /> },
    ],
  },

  // Fallback Catch-all
  {
    path: '*',
    element: <Navigate to="/404" replace />,
  },
]);
