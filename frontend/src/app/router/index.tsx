import { createBrowserRouter, Navigate } from 'react-router-dom';

// Layouts
import { PublicLayout } from '@/layouts/PublicLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { CandidateLayout } from '@/layouts/CandidateLayout';
import { RecruiterLayout } from '@/layouts/RecruiterLayout';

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
    ],
  },

  // Recruiter: post jobs and manage applicants
  {
    path: '/recruiter',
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
    path: '/candidate',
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
