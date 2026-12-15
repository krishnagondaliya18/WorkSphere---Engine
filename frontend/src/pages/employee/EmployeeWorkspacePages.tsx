import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type { TaskStatus, WorkRequestType } from '@/shared/types/workspace';
import {
  CheckCircle2,
  FileText,
  Send,
  UserCircle,
  BellRing,
  CheckCheck,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. EMPLOYEE ASSIGNED TASKS                                                 */
/* -------------------------------------------------------------------------- */
export const EmployeeTasksPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, updateTaskStatus } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const myId = me?.id || user?.id;

  const tasks = state.tasks.filter(
    (t) => t.organizationId === orgId && t.assignedToId === myId
  );
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Assigned Tasks</h1>
        <p className="text-sm text-slate-500">
          Update your task progress directly — changes sync to your Senior Manager and Project KPIs.
        </p>
      </div>

      {tasks.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
          No tasks assigned to you yet. Your Project Manager can delegate tasks from their portal.
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => {
            const proj = projects.find((p) => p.id === t.projectId);
            const assigner = members.find((m) => m.id === t.assignedById);
            return (
              <div
                key={t.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                      {t.priority}
                    </span>
                    <span className="text-xs font-semibold text-teal-700">
                      {proj?.name || 'Workspace Task'}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-1 flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-teal-600" />
                    <span>{t.title}</span>
                  </h3>
                  <p className="text-xs text-slate-600 mt-1">{t.description}</p>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    Assigned by:{' '}
                    <strong>
                      {assigner ? `${assigner.firstName} ${assigner.lastName}` : 'Senior Manager'}
                    </strong>{' '}
                    &bull; Due: {t.dueDate}
                  </p>
                </div>

                <select
                  value={t.status}
                  onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                  className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-slate-50 shrink-0"
                >
                  <option value="TODO">To Do</option>
                  <option value="IN_PROGRESS">In Progress</option>
                  <option value="IN_REVIEW">Ready for Review</option>
                  <option value="DONE">Done</option>
                </select>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 2. SUBMIT DAILY WORK REPORT (Routed to Reporting Senior)                   */
/* -------------------------------------------------------------------------- */
export const EmployeeSubmitReportPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, submitWorkReport } = useWorkspace();
  const navigate = useNavigate();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const senior = state.members.find((m) => m.id === me?.reportsToId);
  const projects = state.projects.filter((p) => p.organizationId === orgId);

  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [hoursWorked, setHoursWorked] = useState(8);
  const [summary, setSummary] = useState('');
  const [completedTasks, setCompletedTasks] = useState('');
  const [blockers, setBlockers] = useState('None');
  const [nextPlan, setNextPlan] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitWorkReport({
      organizationId: orgId,
      employeeId: me?.id || user?.id || '',
      projectId: projectId || undefined,
      date,
      hoursWorked: Number(hoursWorked) || 8,
      summary: summary.trim(),
      completedTasks: completedTasks.trim(),
      blockers: blockers.trim(),
      nextPlan: nextPlan.trim(),
    });
    navigate('/employee/reports');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Submit Daily Work Report</h1>
        <p className="text-sm text-slate-500">
          Your report will be routed automatically to your Senior:{' '}
          <strong className="text-teal-700">
            {senior ? `${senior.firstName} ${senior.lastName} (${senior.designation})` : 'Management / Owner'}
          </strong>
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg bg-white"
            >
              {projects.length === 0 ? (
                <option value="">General Operations</option>
              ) : (
                projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))
              )}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Report Date</label>
            <input
              required
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Hours Worked
            </label>
            <input
              required
              type="number"
              step="0.5"
              min="1"
              max="16"
              value={hoursWorked}
              onChange={(e) => setHoursWorked(Number(e.target.value))}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Daily Summary *
          </label>
          <textarea
            required
            rows={2}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Brief overview of what you accomplished today..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Completed Tasks / Deliverables *
          </label>
          <textarea
            required
            rows={2}
            value={completedTasks}
            onChange={(e) => setCompletedTasks(e.target.value)}
            placeholder="List features, bug fixes, or milestones completed..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Blockers / Help Needed
            </label>
            <textarea
              rows={2}
              value={blockers}
              onChange={(e) => setBlockers(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Tomorrow&apos;s Plan *
            </label>
            <textarea
              required
              rows={2}
              value={nextPlan}
              onChange={(e) => setNextPlan(e.target.value)}
              placeholder="Next priority items..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button
            type="submit"
            className="px-6 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl inline-flex items-center space-x-2 shadow-sm"
          >
            <Send className="w-4 h-4" />
            <span>Submit Report to Senior</span>
          </button>
        </div>
      </form>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. EMPLOYEE REPORT HISTORY                                                 */
/* -------------------------------------------------------------------------- */
export const EmployeeReportsHistoryPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const myId = me?.id || user?.id;
  const members = state.members.filter((m) => m.organizationId === orgId);
  const reports = state.workReports.filter(
    (r) => r.organizationId === orgId && r.employeeId === myId
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Report History &amp; Senior Feedback</h1>
        <p className="text-sm text-slate-500">
          Track approval status and feedback from your reporting senior.
        </p>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
          You haven&apos;t submitted any work reports yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const reviewer = members.find((m) => m.id === rep.reviewerId);
            return (
              <div
                key={rep.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <FileText className="w-4 h-4 text-teal-600" />
                    <span className="font-bold text-sm text-slate-900">{rep.date}</span>
                    <span className="text-xs text-slate-500">&bull; {rep.hoursWorked}h logged</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 text-[11px] font-bold rounded-full ${
                      rep.status === 'APPROVED'
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : rep.status === 'CHANGES_REQUESTED'
                        ? 'bg-amber-50 text-amber-800 border border-amber-200'
                        : 'bg-slate-100 text-slate-700'
                    }`}
                  >
                    {rep.status.replace('_', ' ')}
                  </span>
                </div>

                <p className="text-xs text-slate-700">{rep.summary}</p>
                <div className="text-[11px] text-slate-500">
                  Reviewer:{' '}
                  <strong>
                    {reviewer ? `${reviewer.firstName} ${reviewer.lastName}` : 'Senior Manager'}
                  </strong>
                </div>
                {rep.reviewerComment && (
                  <div className="p-2.5 rounded-lg bg-teal-50/70 border border-teal-100 text-xs text-teal-900">
                    <strong>Senior Feedback:</strong> {rep.reviewerComment}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 4. EMPLOYEE WORK REQUESTS (Extensions / Blockers / Leave)                  */
/* -------------------------------------------------------------------------- */
export const EmployeeRequestsPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, submitWorkRequest } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const myId = me?.id || user?.id || '';
  const requests = state.workRequests.filter(
    (r) => r.organizationId === orgId && r.requesterId === myId
  );

  const [type, setType] = useState<WorkRequestType>('DEADLINE_EXTENSION');
  const [title, setTitle] = useState('');
  const [reason, setReason] = useState('');
  const [requestedDate, setRequestedDate] = useState('2026-12-26');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    submitWorkRequest({
      organizationId: orgId,
      requesterId: myId,
      type,
      title: title.trim(),
      reason: reason.trim(),
      requestedDate: requestedDate || undefined,
    });
    setTitle('');
    setReason('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Work Requests &amp; Escalations</h1>
        <p className="text-sm text-slate-500">
          Raise deadline extensions, blocker escalations, or planned leave requests to your Senior / HR.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleCreate}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900">Raise New Request</h2>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Request Type</label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value as WorkRequestType)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              <option value="DEADLINE_EXTENSION">Deadline Extension (to Senior)</option>
              <option value="BLOCKER_ESCALATION">Blocker Escalation (to Senior)</option>
              <option value="LEAVE_REQUEST">Leave Request (to HR)</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Subject *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Need 2 days for API testing"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Target / Leave Date
            </label>
            <input
              type="date"
              value={requestedDate}
              onChange={(e) => setRequestedDate(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Reason *</label>
            <textarea
              required
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-lg"
          >
            Submit Request
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {requests.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
              No requests raised yet.
            </div>
          ) : (
            requests.map((r) => (
              <div
                key={r.id}
                className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex items-start justify-between gap-3"
              >
                <div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {r.type.replace(/_/g, ' ')}
                  </span>
                  <h3 className="text-sm font-bold text-slate-900 mt-1">{r.title}</h3>
                  <p className="text-xs text-slate-600 mt-0.5">{r.reason}</p>
                  {r.decisionNote && (
                    <p className="text-xs text-teal-700 mt-1">Decision: {r.decisionNote}</p>
                  )}
                </div>
                <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-700 shrink-0">
                  {r.status}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 5. EMPLOYEE PROFILE & REPORTING CHAIN                                      */
/* -------------------------------------------------------------------------- */
export const EmployeeProfilePage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const me = state.members.find(
    (m) =>
      m.organizationId === orgId &&
      (m.id === user?.id || m.email.toLowerCase() === user?.email.toLowerCase())
  );
  const dept = state.departments.find((d) => d.id === me?.departmentId);
  const senior = state.members.find((m) => m.id === me?.reportsToId);

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Profile &amp; Reporting Details</h1>
        <p className="text-sm text-slate-500">
          Your workspace identity, department, and reporting hierarchy.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4">
        <div className="flex items-center space-x-3 pb-4 border-b border-slate-100">
          <div className="w-12 h-12 rounded-full bg-teal-50 text-teal-700 flex items-center justify-center">
            <UserCircle className="w-7 h-7" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {user?.firstName} {user?.lastName}
            </h2>
            <p className="text-xs text-slate-500">{user?.email}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <span className="text-slate-400 uppercase font-semibold">Company Workspace</span>
            <div className="font-bold text-slate-900 mt-0.5">
              {activeOrganization?.organizationName}
            </div>
          </div>
          <div>
            <span className="text-slate-400 uppercase font-semibold">Designation</span>
            <div className="font-bold text-slate-900 mt-0.5">
              {me?.designation || 'Employee'}
            </div>
          </div>
          <div>
            <span className="text-slate-400 uppercase font-semibold">Department</span>
            <div className="font-bold text-slate-900 mt-0.5">{dept?.name || 'General'}</div>
          </div>
          <div>
            <span className="text-slate-400 uppercase font-semibold">Reporting Senior</span>
            <div className="font-bold text-teal-700 mt-0.5">
              {senior ? `${senior.firstName} ${senior.lastName} (${senior.email})` : 'Company Owner'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 6. EMPLOYEE NOTIFICATION CENTER                                            */
/* -------------------------------------------------------------------------- */
export const EmployeeNotificationsPage: React.FC = () => {
  const { user } = useAuth();
  const { state, markNotificationRead, markAllNotificationsRead } = useWorkspace();

  const items = state.notifications.filter((n) => n.recipientUserId === user?.id);

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Notification Center</h1>
          <p className="text-sm text-slate-500">
            Real-time task assignments, report approvals, and workspace updates.
          </p>
        </div>
        {user && items.some((i) => !i.read) && (
          <button
            type="button"
            onClick={() => markAllNotificationsRead(user.id)}
            className="px-3.5 py-2 text-xs font-bold bg-teal-600 text-white rounded-lg inline-flex items-center space-x-1.5"
          >
            <CheckCheck className="w-4 h-4" />
            <span>Mark All Read</span>
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {items.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            You have no notifications right now.
          </div>
        ) : (
          items.map((n) => (
            <div
              key={n.id}
              onClick={() => markNotificationRead(n.id)}
              className={`p-4 flex items-start justify-between gap-3 cursor-pointer ${
                !n.read ? 'bg-teal-50/40' : ''
              }`}
            >
              <div className="flex items-start space-x-3">
                <BellRing className="w-4 h-4 text-teal-600 mt-0.5 shrink-0" />
                <div>
                  <div className="text-xs font-bold text-slate-900">{n.title}</div>
                  <p className="text-xs text-slate-600 mt-0.5">{n.message}</p>
                </div>
              </div>
              {!n.read && <span className="w-2.5 h-2.5 rounded-full bg-teal-600 shrink-0 mt-1" />}
            </div>
          ))
        )}
      </div>
    </div>
  );
};
