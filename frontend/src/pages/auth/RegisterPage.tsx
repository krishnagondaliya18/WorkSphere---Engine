import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { gatewayClient } from '@/shared/api/gatewayClient';
import {
  isBackendUnavailableError,
  isValidApiResponse,
  normalizeAuthSession,
  registerLocalCandidate,
  registerLocalWorkspace,
} from '@/shared/api/localAuthFallback';
import type { ApiResponse } from '@/shared/api/types';
import { Building2, User, Mail, Lock, AlertCircle, Loader2, GraduationCap } from 'lucide-react';

type RegisterTab = 'OWNER' | 'CANDIDATE';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { upsertCandidateProfile } = useWorkspace();

  const [tab, setTab] = useState<RegisterTab>('CANDIDATE');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [organizationName, setOrganizationName] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (firstName.trim().length < 2 || lastName.trim().length < 2) {
      setErrorMessage('First name and last name must be at least 2 characters.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }
    if (tab === 'OWNER' && organizationName.trim().length < 2) {
      setErrorMessage('Please enter your Company / Organization name.');
      return;
    }

    setIsSubmitting(true);
    try {
      if (tab === 'CANDIDATE') {
        const session = registerLocalCandidate({
          firstName,
          lastName,
          email,
          password,
        });
        upsertCandidateProfile({
          id: session.user.id,
          email: session.user.email,
          firstName: session.user.firstName,
          lastName: session.user.lastName,
          phone: '',
          college: '',
          degree: '',
          graduationYear: '2027',
          skills: [],
          resumeUrl: '',
          bio: '',
        });
        login(session.accessToken, session.user, session.memberships);
        navigate('/careers');
        return;
      }

      // Company Owner registration (tries live gateway first, falls back cleanly when static hosted)
      try {
        const response = await gatewayClient.post<ApiResponse<Record<string, unknown>>>(
          '/auth/register',
          {
            firstName,
            lastName,
            email,
            password,
            organizationName,
          }
        );

        if (!isValidApiResponse(response.data)) {
          const session = registerLocalWorkspace({
            firstName,
            lastName,
            email,
            password,
            organizationName,
          });
          login(session.accessToken, session.user, session.memberships);
          navigate('/recruiter/jobs');
          return;
        }

        if (response.data.success && response.data.data) {
          const session = normalizeAuthSession(response.data.data, organizationName);
          login(session.accessToken, session.user, session.memberships);
          navigate('/recruiter/jobs');
          return;
        }

        throw new Error(response.data.message || 'Unable to complete registration.');
      } catch (err: unknown) {
        if (isBackendUnavailableError(err)) {
          const session = registerLocalWorkspace({
            firstName,
            lastName,
            email,
            password,
            organizationName,
          });
          login(session.accessToken, session.user, session.memberships);
          navigate('/recruiter/jobs');
          return;
        }
        throw err;
      }
    } catch (err: unknown) {
      const apiMsg = (err as { response?: { data?: { message?: string } } })?.response?.data
        ?.message;
      const fallbackMsg =
        err instanceof Error ? err.message : 'Registration failed. Please check your details.';
      setErrorMessage(apiMsg || fallbackMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="mb-5 text-center">
        <h2 className="text-xl font-bold text-slate-900">Create WorkSphere Account</h2>
        <p className="text-xs text-slate-500 mt-1">
          Look for jobs, or hire for your company
        </p>
      </div>

      {/* Account Type Tabs */}
      <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100 rounded-xl mb-5 text-[11px] font-bold">
        <button
          type="button"
          onClick={() => {
            setTab('OWNER');
            setErrorMessage(null);
          }}
          className={`py-2 px-2 rounded-lg flex items-center justify-center space-x-1 transition-colors ${
            tab === 'OWNER' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          <Building2 className="w-3.5 h-3.5 shrink-0" />
          <span>Recruiter</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setTab('CANDIDATE');
            setErrorMessage(null);
          }}
          className={`py-2 px-2 rounded-lg flex items-center justify-center space-x-1 transition-colors ${
            tab === 'CANDIDATE' ? 'bg-white text-teal-700 shadow-sm' : 'text-slate-600'
          }`}
        >
          <GraduationCap className="w-3.5 h-3.5 shrink-0" />
          <span>Job Seeker</span>
        </button>
      </div>

      {errorMessage && (
        <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {tab === 'OWNER' && (
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Company / Organization Name *
            </label>
            <div className="relative">
              <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={organizationName}
                onChange={(e) => setOrganizationName(e.target.value)}
                placeholder="Acme Global Inc"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">First Name *</label>
            <div className="relative">
              <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                required
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Krishna"
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name *</label>
            <input
              type="text"
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Gondaliya"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address *</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@company.com"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Password *</label>
          <div className="relative">
            <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="password"
              required
              minLength={6}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Minimum 6 characters"
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full py-2.5 px-4 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm rounded-lg shadow-sm transition-colors flex items-center justify-center space-x-2 disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Setting up account...</span>
            </>
          ) : (
            <span>
              {tab === 'OWNER' ? 'Register as Recruiter' : 'Join as Job Seeker'}
            </span>
          )}
        </button>
      </form>

      <div className="mt-6 text-center text-xs text-slate-500">
        Already registered?{' '}
        <Link to="/login" className="text-teal-600 font-semibold hover:text-teal-700">
          Sign In
        </Link>
      </div>
    </div>
  );
};
