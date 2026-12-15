import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { CheckCircle2, FileText, Send, UserCheck, ArrowRight } from 'lucide-react';

export const EmployeeDashboardPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const senior = state.members.find((m) => m.id === me?.reportsToId);

  const myTasks = state.tasks.filter(
    (t) => t.organizationId === orgId && t.assignedToId === (me?.id || user?.id)
  );
  const openTasks = myTasks.filter((t) => t.status !== 'DONE').length;

  const today = new Date().toISOString().split('T')[0];
  const myReports = state.workReports.filter(
    (r) => r.organizationId === orgId && r.employeeId === (me?.id || user?.id)
  );
  const submittedToday = myReports.some((r) => r.date === today);

  const myRequests = state.workRequests.filter(
    (r) => r.organizationId === orgId && r.requesterId === (me?.id || user?.id) && r.status === 'PENDING'
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Welcome, {user?.firstName || 'Colleague'}
          </h1>
          <p className="text-sm text-slate-500">
            Workforce Portal &bull; {activeOrganization?.organizationName}
            {me?.designation ? ` • ${me.designation}` : ''}
          </p>
        </div>
        <Link
          to="/employee/submit-report"
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm rounded-xl shadow-sm transition-colors self-start"
        >
          <FileText className="w-4 h-4" />
          <span>Submit Today&apos;s Work Report</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Assigned Tasks</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{openTasks}</div>
          <p className="text-xs text-slate-500 mt-1">{myTasks.length} total assigned</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Today&apos;s Report</span>
            <FileText className="w-4 h-4 text-teal-600" />
          </div>
          <div
            className={`text-2xl font-bold ${
              submittedToday ? 'text-emerald-600' : 'text-amber-600'
            }`}
          >
            {submittedToday ? 'Submitted' : 'Pending'}
          </div>
          <p className="text-xs text-slate-500 mt-1">
            {myReports.length} total reports logged
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Open Requests</span>
            <Send className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{myRequests.length}</div>
          <p className="text-xs text-slate-500 mt-1">Pending senior / HR review</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Reporting Senior</span>
            <UserCheck className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-base font-bold text-slate-900 truncate">
            {senior ? `${senior.firstName} ${senior.lastName}` : 'Company Owner'}
          </div>
          <p className="text-xs text-slate-500 mt-1 truncate">
            {senior ? senior.designation : 'Top Leadership'}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Link
          to="/employee/tasks"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">View &amp; Update My Tasks</h3>
            <p className="text-xs text-slate-500 mt-1">
              Move tasks through To Do, In Progress, Review, and Done so your manager sees live progress.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>

        <Link
          to="/employee/reports"
          className="bg-white p-6 rounded-xl border border-slate-200 hover:border-teal-400 shadow-sm flex items-center justify-between transition-colors"
        >
          <div>
            <h3 className="text-base font-bold text-slate-900">
              My Work Reports &amp; Senior Feedback
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Check approval status and comments from your reporting senior.
            </p>
          </div>
          <ArrowRight className="w-5 h-5 text-teal-600 shrink-0" />
        </Link>
      </div>
    </div>
  );
};
