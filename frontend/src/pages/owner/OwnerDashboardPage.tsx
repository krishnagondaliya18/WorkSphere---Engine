import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import {
  Users,
  FolderGit2,
  CheckCircle2,
  TrendingUp,
  ShieldCheck,
  UserPlus,
  PlusCircle,
  Sparkles,
  GitBranch,
  ArrowRight,
  Briefcase,
} from 'lucide-react';

export const OwnerDashboardPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, populateSampleDataForOrg } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const orgMembers = state.members.filter((m) => m.organizationId === orgId);
  const orgDepts = state.departments.filter((d) => d.organizationId === orgId);
  const orgProjects = state.projects.filter((p) => p.organizationId === orgId);
  const orgTasks = state.tasks.filter((t) => t.organizationId === orgId);
  const orgReports = state.workReports.filter((r) => r.organizationId === orgId);
  const orgJobs = state.jobs.filter((j) => j.organizationId === orgId && j.isOpen);
  const orgAudit = state.auditLogs.filter((a) => a.organizationId === orgId);

  const completedTasks = orgTasks.filter((t) => t.status === 'DONE').length;
  const completionPct =
    orgTasks.length > 0 ? Math.round((completedTasks / orgTasks.length) * 100) : 0;

  const today = new Date().toISOString().split('T')[0];
  const reportsToday = orgReports.filter((r) => r.date === today).length;
  const pendingReports = orgReports.filter((r) => r.status === 'PENDING').length;

  const isEmptyStarter = orgMembers.length <= 1 && orgProjects.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Executive Overview</h1>
          <p className="text-sm text-slate-500">
            Workspace: <span className="font-semibold text-slate-700">{activeOrganization?.organizationName}</span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {isEmptyStarter && user && (
            <button
              type="button"
              onClick={() =>
                populateSampleDataForOrg(
                  orgId,
                  activeOrganization?.organizationName || 'Workspace',
                  user.id
                )
              }
              className="inline-flex items-center space-x-1.5 text-xs font-bold text-white bg-teal-600 hover:bg-teal-700 px-3.5 py-2 rounded-lg shadow-sm transition-colors"
            >
              <Sparkles className="w-4 h-4" />
              <span>Load Starter Team &amp; Demo Workflow</span>
            </button>
          )}
          <div className="flex items-center space-x-2 text-xs font-semibold text-teal-700 bg-teal-50 px-3 py-1.5 rounded-lg border border-teal-200">
            <ShieldCheck className="w-4 h-4 text-teal-600" />
            <span>Owner Access Active</span>
          </div>
        </div>
      </div>

      {/* Quick Start Workflow Guide when new company is created */}
      {isEmptyStarter && (
        <div className="bg-gradient-to-r from-teal-50 to-slate-50 border border-teal-200 rounded-2xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-slate-900">
            Welcome to {activeOrganization?.organizationName}! How Your Workspace Connects Together:
          </h2>
          <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-slate-700">
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-teal-700 mb-1">1. Provision Team &amp; Reporting Lines</div>
              <p className="text-slate-600">
                Go to <strong>Workforce Members</strong> to add HR Managers, Senior Project Managers, and Junior Employees with their login Email, Password, and who they report to.
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-teal-700 mb-1">2. Senior ↔ Junior Work Reports</div>
              <p className="text-slate-600">
                Seniors assign tasks in <strong>Project Manager Portal</strong>. Juniors complete tasks &amp; submit daily work reports that route straight to their assigned Senior for approval.
              </p>
            </div>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
              <div className="font-bold text-teal-700 mb-1">3. Public Careers &amp; HR Hiring</div>
              <p className="text-slate-600">
                HR posts jobs visible on <strong>Careers Site</strong>. Students register, apply, receive Virtual Interview links + email alerts, and message HR directly.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Live KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Total Workforce</span>
            <Users className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{orgMembers.length}</div>
          <p className="text-xs text-slate-500 mt-1">Across {orgDepts.length} departments</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Active Projects</span>
            <FolderGit2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{orgProjects.length}</div>
          <p className="text-xs text-slate-500 mt-1">{orgTasks.length} tracked tasks</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Task Completion</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{completionPct}%</div>
          <p className="text-xs text-emerald-600 font-medium mt-1">
            {completedTasks} of {orgTasks.length} completed
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Work Reports</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{orgReports.length}</div>
          <p className="text-xs text-slate-500 mt-1">
            {reportsToday} today &bull; {pendingReports} pending review
          </p>
        </div>
      </div>

      {/* Quick Actions & Reporting Hierarchy */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Quick Workspace Actions</h3>
          <div className="space-y-2">
            <Link
              to="/owner/members"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 transition-colors"
            >
              <div className="flex items-center space-x-2.5 text-xs font-semibold text-slate-800">
                <UserPlus className="w-4 h-4 text-teal-600" />
                <span>Add Member &amp; Set Reporting Line</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              to="/owner/projects"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 transition-colors"
            >
              <div className="flex items-center space-x-2.5 text-xs font-semibold text-slate-800">
                <PlusCircle className="w-4 h-4 text-teal-600" />
                <span>Create Project &amp; Assign Manager</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
            <Link
              to="/hr/recruitment/jobs"
              className="flex items-center justify-between p-3 rounded-lg bg-slate-50 hover:bg-teal-50 border border-slate-200 hover:border-teal-200 transition-colors"
            >
              <div className="flex items-center space-x-2.5 text-xs font-semibold text-slate-800">
                <Briefcase className="w-4 h-4 text-teal-600" />
                <span>Post Career Opening ({orgJobs.length} live)</span>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400" />
            </Link>
          </div>
        </div>

        {/* Senior -> Junior Hierarchy Summary */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center space-x-2">
              <GitBranch className="w-4 h-4 text-teal-600" />
              <h3 className="text-sm font-bold text-slate-900">
                Senior &harr; Junior Reporting Hierarchy
              </h3>
            </div>
            <Link to="/owner/members" className="text-xs font-semibold text-teal-600 hover:underline">
              Manage Hierarchy
            </Link>
          </div>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {orgMembers.map((m) => {
              const senior = orgMembers.find((s) => s.id === m.reportsToId);
              const directReportsCount = orgMembers.filter((j) => j.reportsToId === m.id).length;
              return (
                <div
                  key={m.id}
                  className="p-3 rounded-lg bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <span className="font-bold text-slate-900">
                      {m.firstName} {m.lastName}
                    </span>{' '}
                    <span className="text-slate-500">({m.designation})</span>
                    <div className="text-[11px] text-slate-500 mt-0.5">{m.email}</div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200 font-semibold">
                      {m.role.replace('ROLE_', '').replace(/_/g, ' ')}
                    </span>
                    {senior ? (
                      <span className="px-2 py-0.5 rounded-full bg-slate-200/70 text-slate-700">
                        Reports to: <strong>{senior.firstName} {senior.lastName}</strong>
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                        Top Leadership
                      </span>
                    )}
                    {directReportsCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {directReportsCount} direct report{directReportsCount > 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Audit Activity */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-slate-900">Recent Workspace Activity</h3>
          <Link to="/owner/audit-logs" className="text-xs font-semibold text-teal-600 hover:underline">
            View Full Audit Trail
          </Link>
        </div>
        {orgAudit.length === 0 ? (
          <p className="text-xs text-slate-400">No audit entries recorded yet.</p>
        ) : (
          <div className="divide-y divide-slate-100">
            {orgAudit.slice(0, 5).map((log) => (
              <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div>
                  <span className="font-semibold text-slate-800">{log.actorName}</span>{' '}
                  <span className="text-slate-500">({log.action.replace(/_/g, ' ')})</span> &mdash;{' '}
                  <span className="font-medium text-teal-700">{log.target}</span>
                  <p className="text-[11px] text-slate-500">{log.details}</p>
                </div>
                <span className="text-[11px] text-slate-400 shrink-0">
                  {new Date(log.createdAt).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
