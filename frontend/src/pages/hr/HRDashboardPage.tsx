import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { Users, UserPlus, Briefcase, Calendar, ArrowRight } from 'lucide-react';

export const HRDashboardPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);
  const openJobs = state.jobs.filter((j) => j.organizationId === orgId && j.isOpen);
  const apps = state.applications.filter((a) => a.organizationId === orgId);
  const interviews = state.interviews.filter(
    (i) => i.organizationId === orgId && i.status === 'SCHEDULED'
  );
  const leaves = state.workRequests.filter(
    (r) => r.organizationId === orgId && r.type === 'LEAVE_REQUEST' && r.status === 'PENDING'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">HR Operations Dashboard</h1>
        <p className="text-sm text-slate-500">
          Manage workforce directory, open job postings, candidate interviews, and leaves in{' '}
          <span className="font-semibold text-slate-700">{activeOrganization?.organizationName}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Employees</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{members.length}</div>
          <p className="text-xs text-slate-500 mt-1">In company directory</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Positions</span>
            <UserPlus className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{openJobs.length}</div>
          <p className="text-xs text-slate-500 mt-1">Live on public /careers page</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Candidates Applied</span>
            <Briefcase className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{apps.length}</div>
          <p className="text-xs text-slate-500 mt-1">{interviews.length} interviews scheduled</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Leave Requests</span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{leaves.length}</div>
          <p className="text-xs text-slate-500 mt-1">Pending HR approval</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/hr/recruitment/jobs"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">Post &amp; Manage Job Openings</h3>
            <p className="text-xs text-slate-500 mt-1">
              Jobs posted here automatically appear on the public Careers Portal for students to apply.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>

        <Link
          to="/hr/recruitment/candidates"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Candidate Pipeline, Interviews &amp; Chat
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Review student applications, schedule virtual meetings with email invites, and chat directly.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>
      </div>
    </div>
  );
};
