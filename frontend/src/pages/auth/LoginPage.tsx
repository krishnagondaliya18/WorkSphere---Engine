import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { gatewayClient } from '@/shared/api/gatewayClient';
import {
  isBackendUnavailableError,
  isValidApiResponse,
  loginLocalWorkspace,
  normalizeAuthSession,
  SEEDED_DEMO_USERS,
} from '@/shared/api/localAuthFallback';
import type { ApiResponse, OrganizationMembership } from '@/shared/api/types';
import { Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';

const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginFormData = z.infer<typeof loginSchema>;

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
  });

  const redirectBySession = (
    memberships: OrganizationMembership[],
    roles: string[] = []
  ) => {
    if (roles.includes('ROLE_CANDIDATE') && memberships.length === 0) {
      navigate('/candidate/applications');
      return;
    }
    if (memberships.length > 0) {
      const firstRole = memberships[0].role;
      if (firstRole === 'ROLE_COMPANY_OWNER') navigate('/owner/dashboard');
      else if (firstRole === 'ROLE_HR_MANAGER') navigate('/hr/dashboard');
      else if (firstRole === 'ROLE_PROJECT_MANAGER') navigate('/manager/dashboard');
      else if (firstRole === 'ROLE_CANDIDATE') navigate('/candidate/applications');
      else navigate('/employee/dashboard');
    } else {
      navigate('/select-organization');
    }
  };

  const onSubmit = async (data: LoginFormData) => {
    setErrorMessage(null);
    try {
      const response = await gatewayClient.post<ApiResponse<Record<string, unknown>>>(
        '/auth/login',
        data
      );

      if (!isValidApiResponse(response.data)) {
        const session = loginLocalWorkspace(data);
        login(session.accessToken, session.user, session.memberships);
        redirectBySession(session.memberships, session.user.roles);
        return;
      }

      if (response.data.success && response.data.data) {
        const session = normalizeAuthSession(response.data.data);
        login(session.accessToken, session.user, session.memberships);
        redirectBySession(session.memberships, session.user.roles);
        return;
      }

      throw new Error(response.data.message || 'Unable to sign in.');
    } catch (err: unknown) {
      if (isBackendUnavailableError(err)) {
        try {
          const session = loginLocalWorkspace(data);
          login(session.accessToken, session.user, session.memberships);
          redirectBySession(session.memberships, session.user.roles);
          return;
        } catch (localErr: unknown) {
          const localMsg =
            localErr instanceof Error ? localErr.message : 'Invalid email or password.';
          setErrorMessage(localMsg);
          return;
        }
      }

      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      const fallbackMsg =
        err instanceof Error ? err.message : 'Invalid email or password. Please try again.';
      setErrorMessage(apiMsg || fallbackMsg);
    }
  };

  const handleQuickDemoSignIn = (email: string) => {
    const demoAccount = SEEDED_DEMO_USERS.find((u) => u.user.email === email);
    if (!demoAccount) return;
    login(`ws_demo_${demoAccount.user.id}`, demoAccount.user, demoAccount.memberships);
    redirectBySession(demoAccount.memberships, demoAccount.user.roles);
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">Sign in to your account</h2>
        <p className="text-xs text-slate-500 mt-1">Access your company workspace</p>
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Work Email</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="email"
              {...register('email')}
              placeholder="alex@acmecorp.com"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-xs font-semibold text-slate-700">Password</label>
            <a href="#forgot" className="text-xs text-teal-600 hover:text-teal-700 font-medium">
              Forgot?
            </a>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="password"
              {...register('password')}
              placeholder="••••••••"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-transparent"
            />
          </div>
          {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Authenticating...</span>
            </>
          ) : (
            <span>Sign In</span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500">
        Don&apos;t have an organization workspace yet?{' '}
        <Link to="/register" className="text-teal-600 font-semibold hover:text-teal-700">
          Create one now
        </Link>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 text-center mb-2.5">
          Instant Portal Preview
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => handleQuickDemoSignIn('owner@worksphere.app')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-800 transition-colors"
          >
            Company Owner
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoSignIn('hr@worksphere.app')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-800 transition-colors"
          >
            HR Manager
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoSignIn('manager@worksphere.app')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-800 transition-colors"
          >
            Project Manager
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoSignIn('employee@worksphere.app')}
            className="px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-200 text-slate-700 hover:bg-teal-50 hover:border-teal-300 hover:text-teal-800 transition-colors"
          >
            Employee
          </button>
          <button
            type="button"
            onClick={() => handleQuickDemoSignIn('student@worksphere.app')}
            className="col-span-2 px-2.5 py-1.5 text-xs font-medium rounded-lg border border-teal-200 bg-teal-50/50 text-teal-800 hover:bg-teal-100 transition-colors"
          >
            Student / Candidate Portal
          </button>
        </div>
      </div>
    </div>
  );
};
