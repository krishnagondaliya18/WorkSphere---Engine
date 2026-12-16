import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { CheckCircle2, FileText, Send, UserCheck, ArrowRight } from 'lucide-react';
import { StatCard } from '@/shared/components/ui/StatCard';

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
      <div className="rounded-2xl bg-gradient-to-r from-teal-700 via-teal-600 to-violet-600 p-6 sm:p-8 text-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Welcome, {user?.firstName || 'Colleague'}
          </h1>
          <p className="text-sm text-teal-100 mt-1">
            {activeOrganization?.organizationName}
            {me?.designation ? ` • ${me.designation}` : ''}
          </p>
        </div>
        <Link
          to="/employee/submit-report"
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-white text-teal-700 hover:bg-teal-50 font-bold text-sm rounded-xl shadow-sm transition-colors self-start"
        >
          <FileText className="w-4 h-4" />
          <span>{submittedToday ? 'Add another report' : "Submit Today's Work Report"}</span>
        </Link>
      </div>

      <ol className="grid grid-cols-1 sm:grid-cols-3 gap-3" aria-label="Today's workflow">
        {[
          { title: 'Work on tasks', note: openTasks ? `${openTasks} open` : 'All done', done: openTasks === 0, to: '/employee/tasks' },
          { title: 'Submit daily report', note: submittedToday ? 'Submitted today' : 'Not yet submitted', done: submittedToday, to: '/employee/submit-report' },
          { title: 'Check feedback', note: `${myReports.length} reports logged`, done: false, to: '/employee/reports' },
        ].map((step, i) => (
          <li key={step.title}>
            <Link
              to={step.to}
              className="flex items-center gap-3 bg-white rounded-2xl border border-slate-200/80 p-4 shadow-sm hover:border-teal-400 transition-colors"
            >
              <span
                className={`w-8 h-8 shrink-0 rounded-full flex items-center justify-center text-sm font-bold ${
                  step.done ? 'bg-emerald-500 text-white' : 'bg-teal-50 text-teal-700'
                }`}
              >
                {step.done ? '✓' : i + 1}
              </span>
              <span className="min-w-0">
                <span className="block text-sm font-bold text-slate-900">{step.title}</span>
                <span className="block text-xs text-slate-500">{step.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Assigned Tasks" value={openTasks} hint={`${myTasks.length} total assigned`} icon={CheckCircle2} />
        <StatCard
          label="Today's Report"
          value={submittedToday ? 'Submitted' : 'Pending'}
          hint={`${myReports.length} total reports logged`}
          icon={FileText}
          tone={submittedToday ? 'emerald' : 'amber'}
        />
        <StatCard label="Open Requests" value={myRequests.length} hint="Pending senior / HR review" icon={Send} tone="sky" />
        <StatCard
          label="Reporting Senior"
          value={<span className="text-base">{senior ? `${senior.firstName} ${senior.lastName}` : 'Company Owner'}</span>}
          hint={senior ? senior.designation : 'Top Leadership'}
          icon={UserCheck}
        />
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
