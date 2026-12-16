import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import { AppLayout } from '@/layouts/AppLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { CandidateLayout, RecruiterLayout } from '@/layouts/SectionLayout';
import { ProfilePage } from '@/pages/profile/ProfilePage';
import { NetworkPage } from '@/pages/network/NetworkPage';
import { MessagesPage } from '@/pages/messages/MessagesPage';
import { SettingsPage } from '@/pages/settings/SettingsPage';

// Guards
import { ProtectedRoute } from '@/shared/components/guard/ProtectedRoute';
import { RoleGuard } from '@/shared/components/guard/RoleGuard';

// Public & Auth Pages
import { LandingPage } from '@/pages/public/LandingPage';
import { CareersPage } from '@/pages/public/CareersPage';
import { NotFoundPage } from '@/pages/public/NotFoundPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';

import { FeedPage } from '@/pages/feed/FeedPage';

import { RecruiterJobsPage, RecruiterApplicantsPage } from '@/pages/recruiter/RecruiterPages';

// Candidate / Student Pages
import { CandidatePortalPage } from '@/pages/candidate/CandidatePortalPage';
import {
  CandidateInterviewsPage,
  CandidateMessagesPage,
  CandidateProfilePage,
} from '@/pages/candidate/CandidateWorkspacePages';

export const router = createBrowserRouter([
  // Auth Routes
  {
    path: '/',
    element: <AuthLayout />,
    children: [
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },

  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'feed', element: <FeedPage /> },
      { path: 'careers', element: <CareersPage /> },
      { path: 'network', element: <NetworkPage /> },
      { path: 'profiles', element: <Navigate to="/network" replace /> },
      { path: 'in/:email', element: <ProfilePage /> },
      { path: 'messages', element: <ProtectedRoute><MessagesPage /></ProtectedRoute> },
      { path: 'settings', element: <ProtectedRoute><SettingsPage /></ProtectedRoute> },
      { path: '404', element: <NotFoundPage /> },
      // Recruiter: post jobs and manage applicants
      {
        path: 'recruiter',
        element: (
          <ProtectedRoute>
            <RoleGuard allowedRoles={['ROLE_HR_MANAGER', 'ROLE_COMPANY_OWNER', 'ROLE_PLATFORM_ADMIN']}>
              <RecruiterLayout />
            </RoleGuard>
          </ProtectedRoute>
        ),
        children: [
          { index: true, element: <Navigate to="/recruiter/jobs" replace /> },
          { path: 'jobs', element: <RecruiterJobsPage /> },
          { path: 'applicants', element: <RecruiterApplicantsPage /> },
        ],
      },

      // Candidate / Student Portal Routes
      {
        path: 'candidate',
        element: (
          <ProtectedRoute>
            <CandidateLayout />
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
    ],
  },

  // Links from the earlier company-workspace version
  { path: '/owner/*', element: <Navigate to="/recruiter/jobs" replace /> },
  { path: '/hr/*', element: <Navigate to="/recruiter/applicants" replace /> },
  { path: '/manager/*', element: <Navigate to="/feed" replace /> },
  { path: '/employee/*', element: <Navigate to="/feed" replace /> },

  // Fallback Catch-all
  {
    path: '*',
    element: <Navigate to="/404" replace />,
  },
]);
