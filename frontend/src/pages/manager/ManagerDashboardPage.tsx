import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { FolderKanban, CheckSquare, Clock, AlertTriangle, ArrowRight } from 'lucide-react';

export const ManagerDashboardPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const tasks = state.tasks.filter((t) => t.organizationId === orgId);
  const reports = state.workReports.filter((r) => r.organizationId === orgId);
  const requests = state.workRequests.filter(
    (r) => r.organizationId === orgId && r.status === 'PENDING'
  );
  const teamMembers = state.members.filter(
    (m) => m.organizationId === orgId && m.reportsToId === user?.id
  );

  const pendingReports = reports.filter((r) => r.status === 'PENDING').length;
  const inProgressTasks = tasks.filter((t) => t.status !== 'DONE').length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
          Project Manager Dashboard (Senior Portal)
        </h1>
        <p className="text-sm text-slate-500">
          Assign tasks, review junior daily work reports, and resolve blockers in{' '}
          <span className="font-semibold text-slate-700">{activeOrganization?.organizationName}</span>
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Projects</span>
            <FolderKanban className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{projects.length}</div>
          <p className="text-xs text-slate-500 mt-1">{teamMembers.length} direct junior reports</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pending Reports</span>
            <Clock className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{pendingReports}</div>
          <p className="text-xs text-amber-600 font-medium mt-1">Awaiting your senior review</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Tasks</span>
            <CheckSquare className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{inProgressTasks}</div>
          <p className="text-xs text-slate-500 mt-1">Out of {tasks.length} total tasks</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Team Requests</span>
            <AlertTriangle className="w-4 h-4 text-rose-500" />
          </div>
          <div className="text-2xl font-bold text-rose-600">{requests.length}</div>
          <p className="text-xs text-rose-600 font-medium mt-1">Extensions / Blockers pending</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/manager/work-reports"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">
              Review Junior Daily Work Reports ({pendingReports} pending)
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Approve completed work or send revision feedback directly to team members.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>

        <Link
          to="/manager/tasks"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">Assign &amp; Track Team Tasks</h3>
            <p className="text-xs text-slate-500 mt-1">
              Delegate project tasks with deadlines and priorities across your team.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>
      </div>
    </div>
  );
};
