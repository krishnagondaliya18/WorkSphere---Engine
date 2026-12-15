import React, { useState } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type { TaskPriority, TaskStatus } from '@/shared/types/workspace';
import { OwnerProjectsPage } from '@/pages/owner/OwnerWorkspacePages';
import {
  CheckSquare,
  FileCheck2,
  Plus,
  CheckCircle2,
  AlertCircle,
  Users2,
  CalendarClock,
} from 'lucide-react';

export const ManagerProjectsPage = OwnerProjectsPage;

/* -------------------------------------------------------------------------- */
/* MANAGER TASK MANAGEMENT PAGE                                               */
/* -------------------------------------------------------------------------- */
export const ManagerTasksPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, addTask, updateTaskStatus } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);
  const tasks = state.tasks.filter((t) => t.organizationId === orgId);

  const [projectId, setProjectId] = useState(projects[0]?.id || '');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assignedToId, setAssignedToId] = useState(
    members.find((m) => m.role === 'ROLE_EMPLOYEE')?.id || members[0]?.id || ''
  );
  const [priority, setPriority] = useState<TaskPriority>('MEDIUM');
  const [dueDate, setDueDate] = useState('2026-12-24');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !assignedToId) return;
    addTask({
      organizationId: orgId,
      projectId: projectId || projects[0]?.id || 'general',
      title: title.trim(),
      description: description.trim(),
      assignedToId,
      assignedById: user?.id || 'manager',
      priority,
      dueDate,
    });
    setTitle('');
    setDescription('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Task Management &amp; Delegation</h1>
        <p className="text-sm text-slate-500">
          Assign tasks to team members; assignees receive instant workspace notifications.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handleAddTask}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3.5 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-teal-600" />
            <span>Assign New Task</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Project</label>
            <select
              value={projectId}
              onChange={(e) => setProjectId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {projects.length === 0 ? (
                <option value="general">General Workspace Tasks</option>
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
            <label className="block text-xs font-semibold text-slate-700 mb-1">Task Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Build REST endpoint for invoices"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Assign To (Junior / Team Member) *
            </label>
            <select
              required
              value={assignedToId}
              onChange={(e) => setAssignedToId(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.designation})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as TaskPriority)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="LOW">Low</option>
                <option value="MEDIUM">Medium</option>
                <option value="HIGH">High</option>
                <option value="URGENT">Urgent</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Instructions</label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Acceptance criteria and notes..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-lg"
          >
            Assign Task
          </button>
        </form>

        <div className="lg:col-span-2 space-y-3">
          {tasks.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
              No tasks assigned yet.
            </div>
          ) : (
            tasks.map((t) => {
              const assignee = members.find((m) => m.id === t.assignedToId);
              const project = projects.find((p) => p.id === t.projectId);
              return (
                <div
                  key={t.id}
                  className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                        {t.priority}
                      </span>
                      <span className="text-xs font-semibold text-teal-700">
                        {project?.name || 'General'}
                      </span>
                    </div>
                    <h3 className="text-sm font-bold text-slate-900 mt-1 flex items-center space-x-1.5">
                      <CheckSquare className="w-4 h-4 text-teal-600" />
                      <span>{t.title}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">{t.description}</p>
                    <p className="text-[11px] text-slate-500 mt-1">
                      Assigned to:{' '}
                      <strong>
                        {assignee ? `${assignee.firstName} ${assignee.lastName}` : 'Member'}
                      </strong>{' '}
                      &bull; Due: {t.dueDate}
                    </p>
                  </div>

                  <select
                    value={t.status}
                    onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskStatus)}
                    className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50 shrink-0"
                  >
                    <option value="TODO">To Do</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="DONE">Done</option>
                  </select>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MANAGER WORK REPORTS REVIEW QUEUE (Connected Senior <- Junior Reporting)   */
/* -------------------------------------------------------------------------- */
export const ManagerWorkReportsPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, reviewWorkReport } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const [scope, setScope] = useState<'DIRECT' | 'ALL'>('ALL');
  const [comments, setComments] = useState<Record<string, string>>({});

  const reports = state.workReports.filter((r) => {
    if (r.organizationId !== orgId) return false;
    if (scope === 'DIRECT') {
      const emp = members.find((m) => m.id === r.employeeId);
      return r.reviewerId === user?.id || emp?.reportsToId === user?.id;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Review Junior Work Reports
          </h1>
          <p className="text-sm text-slate-500">
            Daily reports submitted by junior team members connect directly to their Senior Manager for approval.
          </p>
        </div>

        <div className="flex rounded-lg border border-slate-200 bg-white p-1 text-xs font-semibold self-start">
          <button
            type="button"
            onClick={() => setScope('ALL')}
            className={`px-3 py-1.5 rounded-md ${
              scope === 'ALL' ? 'bg-teal-600 text-white' : 'text-slate-600'
            }`}
          >
            All Org Reports
          </button>
          <button
            type="button"
            onClick={() => setScope('DIRECT')}
            className={`px-3 py-1.5 rounded-md ${
              scope === 'DIRECT' ? 'bg-teal-600 text-white' : 'text-slate-600'
            }`}
          >
            My Direct Juniors
          </button>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
          No work reports submitted in this view yet.
        </div>
      ) : (
        <div className="space-y-4">
          {reports.map((rep) => {
            const emp = members.find((m) => m.id === rep.employeeId);
            const senior = members.find((m) => m.id === (rep.reviewerId || emp?.reportsToId));
            const proj = projects.find((p) => p.id === rep.projectId);

            return (
              <div
                key={rep.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <FileCheck2 className="w-4 h-4 text-teal-600" />
                      <span className="font-bold text-sm text-slate-900">
                        {emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'}
                      </span>
                      <span className="text-xs text-slate-500">
                        &bull; {rep.date} &bull; {rep.hoursWorked}h
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Project: <strong>{proj?.name || 'General'}</strong> &bull; Routed to Senior:{' '}
                      <strong>
                        {senior ? `${senior.firstName} ${senior.lastName}` : 'Leadership'}
                      </strong>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 text-[11px] font-bold rounded-full self-start ${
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

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="font-bold text-slate-700">Summary:</span>
                    <p className="text-slate-600 mt-0.5">{rep.summary}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-700">Completed Tasks:</span>
                    <p className="text-slate-600 mt-0.5">{rep.completedTasks}</p>
                  </div>
                  <div>
                    <span className="font-bold text-rose-700">Blockers:</span>
                    <p className="text-slate-600 mt-0.5">{rep.blockers || 'None'}</p>
                  </div>
                  <div>
                    <span className="font-bold text-teal-700">Next Plan:</span>
                    <p className="text-slate-600 mt-0.5">{rep.nextPlan}</p>
                  </div>
                </div>

                {rep.status === 'PENDING' ? (
                  <div className="flex flex-col sm:flex-row gap-2 pt-1">
                    <input
                      value={comments[rep.id] || ''}
                      onChange={(e) =>
                        setComments((prev) => ({ ...prev, [rep.id]: e.target.value }))
                      }
                      placeholder="Add senior review feedback for your junior..."
                      className="flex-1 px-3 py-2 text-xs border border-slate-300 rounded-lg"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        reviewWorkReport(
                          rep.id,
                          'APPROVED',
                          comments[rep.id] || 'Great work, approved!'
                        )
                      }
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg inline-flex items-center justify-center space-x-1"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        reviewWorkReport(
                          rep.id,
                          'CHANGES_REQUESTED',
                          comments[rep.id] || 'Please update details and clarify blockers.'
                        )
                      }
                      className="px-4 py-2 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-bold rounded-lg"
                    >
                      Request Changes
                    </button>
                  </div>
                ) : (
                  rep.reviewerComment && (
                    <div className="text-xs text-slate-600 italic">
                      Senior Feedback: &ldquo;{rep.reviewerComment}&rdquo;
                    </div>
                  )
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
/* MANAGER WORK REQUESTS & BLOCKERS PAGE                                      */
/* -------------------------------------------------------------------------- */
export const ManagerRequestsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, reviewWorkRequest } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);
  const requests = state.workRequests.filter((r) => r.organizationId === orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Work Requests &amp; Blockers</h1>
        <p className="text-sm text-slate-500">
          Review deadline extension requests, blocker escalations, and leave notices from your team.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {requests.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">No requests raised yet.</div>
        ) : (
          requests.map((req) => {
            const emp = members.find((m) => m.id === req.requesterId);
            return (
              <div
                key={req.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 text-amber-500" />
                    <span className="text-sm font-bold text-slate-900">{req.title}</span>
                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-600">
                      {req.type.replace(/_/g, ' ')}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{req.reason}</p>
                  <p className="text-[11px] text-slate-400">
                    From: {emp ? `${emp.firstName} ${emp.lastName}` : 'Member'}
                    {req.requestedDate ? ` • Requested Date: ${req.requestedDate}` : ''}
                  </p>
                </div>

                {req.status === 'PENDING' ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => reviewWorkRequest(req.id, 'APPROVED', 'Approved by Senior')}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-lg"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => reviewWorkRequest(req.id, 'REJECTED', 'Rejected by Senior')}
                      className="px-3 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold rounded-lg"
                    >
                      Reject
                    </button>
                  </div>
                ) : (
                  <span className="px-3 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-700">
                    {req.status}
                  </span>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* MANAGER TEAM ALLOCATION & SCHEDULES                                        */
/* -------------------------------------------------------------------------- */
export const ManagerTeamPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);
  const tasks = state.tasks.filter((t) => t.organizationId === orgId);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Team Allocation</h1>
        <p className="text-sm text-slate-500">
          Workload visibility and senior-junior reporting alignment across your team.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {members.map((m) => {
          const senior = members.find((s) => s.id === m.reportsToId);
          const openTasks = tasks.filter(
            (t) => t.assignedToId === m.id && t.status !== 'DONE'
          ).length;
          return (
            <div key={m.id} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-full bg-teal-50 text-teal-700 font-bold flex items-center justify-center">
                  <Users2 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900">
                    {m.firstName} {m.lastName}
                  </h3>
                  <p className="text-xs text-slate-500">{m.designation}</p>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-100 text-xs space-y-1 text-slate-600">
                <div>
                  Reports to:{' '}
                  <strong>
                    {senior ? `${senior.firstName} ${senior.lastName}` : 'Top Leadership'}
                  </strong>
                </div>
                <div className="text-teal-700 font-semibold">{openTasks} active tasks</div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const ManagerSchedulesPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();
  const orgId = activeOrganization?.organizationId || '';
  const projects = state.projects.filter((p) => p.organizationId === orgId);
  const tasks = state.tasks.filter((t) => t.organizationId === orgId && t.status !== 'DONE');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Milestones &amp; Deadlines</h1>
        <p className="text-sm text-slate-500">Upcoming project and task delivery dates.</p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3">
        {projects.map((p) => (
          <div
            key={p.id}
            className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs"
          >
            <div className="flex items-center space-x-2.5">
              <CalendarClock className="w-4 h-4 text-teal-600" />
              <div>
                <div className="font-bold text-slate-900">{p.name}</div>
                <div className="text-slate-500">{p.status}</div>
              </div>
            </div>
            <span className="font-mono font-semibold text-teal-700">Due: {p.deadline}</span>
          </div>
        ))}
        {tasks.map((t) => (
          <div
            key={t.id}
            className="p-3 rounded-lg border border-slate-100 flex items-center justify-between text-xs"
          >
            <span className="font-medium text-slate-800">{t.title}</span>
            <span className="font-mono text-slate-500">Task Due: {t.dueDate}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
