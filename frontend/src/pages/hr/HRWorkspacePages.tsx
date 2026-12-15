import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type {
  ApplicationStatus,
  EmploymentType,
  InterviewMode,
  JobApplicationRecord,
  WorkMode,
} from '@/shared/types/workspace';
import {
  Briefcase,
  Calendar,
  Mail,
  MessageSquare,
  Plus,
  Send,
  Trash2,
  UserCheck,
  Video,
  X,
  ExternalLink,
  CheckCircle2,
} from 'lucide-react';
import { OwnerDepartmentsPage, OwnerMembersPage, OwnerSettingsPage } from '@/pages/owner/OwnerWorkspacePages';

export const HREmployeesPage = OwnerMembersPage;
export const HRDepartmentsPage = OwnerDepartmentsPage;
export const HRSettingsPage = OwnerSettingsPage;

/* -------------------------------------------------------------------------- */
/* HR DESIGNATIONS PAGE                                                       */
/* -------------------------------------------------------------------------- */
export const HRDesignationsPage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state } = useWorkspace();
  const orgId = activeOrganization?.organizationId || '';
  const members = state.members.filter((m) => m.organizationId === orgId);

  const designationMap = new Map<string, number>();
  members.forEach((m) => {
    designationMap.set(m.designation, (designationMap.get(m.designation) || 0) + 1);
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Designations &amp; Role Grades</h1>
        <p className="text-sm text-slate-500">
          Active job titles across your organization directory.
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {Array.from(designationMap.entries()).map(([title, count]) => (
          <div key={title} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <div className="text-sm font-bold text-slate-900">{title}</div>
            <div className="text-xs text-teal-700 font-semibold mt-1">
              {count} team member{count !== 1 ? 's' : ''}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* HR ATTENDANCE & LEAVE APPROVALS PAGE                                       */
/* -------------------------------------------------------------------------- */
export const HRAttendancePage: React.FC = () => {
  const { activeOrganization } = useAuth();
  const { state, reviewWorkRequest } = useWorkspace();
  const orgId = activeOrganization?.organizationId || '';

  const members = state.members.filter((m) => m.organizationId === orgId);
  const leaveRequests = state.workRequests.filter(
    (r) => r.organizationId === orgId && r.type === 'LEAVE_REQUEST'
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Attendance &amp; Leave Approvals</h1>
        <p className="text-sm text-slate-500">
          Review employee leave requests and track team availability.
        </p>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 shadow-sm divide-y divide-slate-100">
        {leaveRequests.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-400">
            No leave requests submitted yet.
          </div>
        ) : (
          leaveRequests.map((req) => {
            const emp = members.find((m) => m.id === req.requesterId);
            return (
              <div
                key={req.id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="text-sm font-bold text-slate-900">
                    {req.title}{' '}
                    <span className="text-xs font-normal text-slate-500">
                      ({emp ? `${emp.firstName} ${emp.lastName}` : 'Employee'})
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{req.reason}</p>
                  {req.requestedDate && (
                    <div className="text-[11px] text-teal-700 font-semibold mt-1">
                      Requested Date: {req.requestedDate}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {req.status === 'PENDING' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => reviewWorkRequest(req.id, 'APPROVED', 'Approved by HR')}
                        className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          reviewWorkRequest(req.id, 'REJECTED', 'Unable to approve on this date')
                        }
                        className="px-3 py-1.5 text-xs font-bold bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg"
                      >
                        Reject
                      </button>
                    </>
                  ) : (
                    <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-slate-100 text-slate-700">
                      {req.status}
                    </span>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* HR JOB POSTINGS PAGE (Synced to Public /careers Portal)                    */
/* -------------------------------------------------------------------------- */
export const HRJobsPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state, addJobPosting, toggleJobStatus, deleteJobPosting } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const orgName = activeOrganization?.organizationName || 'Company';
  const jobs = state.jobs.filter((j) => j.organizationId === orgId);

  const [title, setTitle] = useState('');
  const [department, setDepartment] = useState('Engineering');
  const [location, setLocation] = useState('Remote / India');
  const [workMode, setWorkMode] = useState<WorkMode>('Hybrid');
  const [employmentType, setEmploymentType] = useState<EmploymentType>('Internship');
  const [salaryRange, setSalaryRange] = useState('₹20,000 – ₹35,000 / month');
  const [experienceLevel, setExperienceLevel] = useState('Students / Freshers');
  const [skillsText, setSkillsText] = useState('Java, React, SQL');
  const [description, setDescription] = useState('');
  const [postedNotice, setPostedNotice] = useState(false);

  const handlePostJob = (e: React.FormEvent) => {
    e.preventDefault();
    addJobPosting({
      organizationId: orgId,
      organizationName: orgName,
      title: title.trim(),
      department: department.trim(),
      location: location.trim(),
      workMode,
      employmentType,
      salaryRange: salaryRange.trim(),
      experienceLevel: experienceLevel.trim(),
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      description: description.trim(),
      postedById: user?.id || 'hr',
    });
    setTitle('');
    setDescription('');
    setPostedNotice(true);
    setTimeout(() => setPostedNotice(false), 3500);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Job Postings</h1>
          <p className="text-sm text-slate-500">
            Jobs published here are immediately visible to students &amp; applicants on the public Careers site.
          </p>
        </div>
        <Link
          to="/careers"
          className="inline-flex items-center space-x-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-lg self-start"
        >
          <span>View Public Careers Page</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
      </div>

      {postedNotice && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>Job published! Students can now see and apply to this role on /careers.</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form
          onSubmit={handlePostJob}
          className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit"
        >
          <h2 className="text-sm font-bold text-slate-900 flex items-center space-x-2">
            <Plus className="w-4 h-4 text-teal-600" />
            <span>Publish New Job Opening</span>
          </h2>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Job Title *</label>
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Full-Stack Developer Intern"
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Type</label>
              <select
                value={employmentType}
                onChange={(e) => setEmploymentType(e.target.value as EmploymentType)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Internship">Internship</option>
                <option value="Full-Time">Full-Time</option>
                <option value="Contract">Contract</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Work Mode</label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
              >
                <option value="Remote">Remote</option>
                <option value="Hybrid">Hybrid</option>
                <option value="On-site">On-site</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Department</label>
              <input
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Location</label>
              <input
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Salary / Stipend
              </label>
              <input
                value={salaryRange}
                onChange={(e) => setSalaryRange(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Experience</label>
              <input
                value={experienceLevel}
                onChange={(e) => setExperienceLevel(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Required Skills (comma separated)
            </label>
            <input
              value={skillsText}
              onChange={(e) => setSkillsText(e.target.value)}
              className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Role Description *
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Responsibilities, learning opportunities, and expectations..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-lg"
          >
            Publish Job Opening
          </button>
        </form>

        <div className="lg:col-span-2 space-y-4">
          {jobs.length === 0 ? (
            <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
              No job postings created by {orgName} yet.
            </div>
          ) : (
            jobs.map((job) => {
              const appCount = state.applications.filter((a) => a.jobId === job.id).length;
              return (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          job.isOpen
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-slate-100 text-slate-600'
                        }`}
                      >
                        {job.isOpen ? 'OPEN' : 'CLOSED'}
                      </span>
                      <span className="text-xs text-slate-500">
                        {job.employmentType} &bull; {job.workMode}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-1">{job.title}</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {job.department} &bull; {job.location} &bull; {job.salaryRange}
                    </p>
                    <p className="text-xs font-semibold text-teal-700 mt-1.5">
                      {appCount} candidate application{appCount !== 1 ? 's' : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleJobStatus(job.id)}
                      className="px-3 py-1.5 text-xs font-semibold rounded-lg border border-slate-200 hover:bg-slate-50"
                    >
                      {job.isOpen ? 'Close Role' : 'Reopen Role'}
                    </button>
                    <button
                      type="button"
                      onClick={() => deleteJobPosting(job.id)}
                      className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                      title="Delete job"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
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
/* HR CANDIDATE PIPELINE, VIRTUAL INTERVIEW SCHEDULING, MAIL & LIVE CHAT      */
/* -------------------------------------------------------------------------- */
export const HRCandidatesPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const {
    state,
    updateApplicationStatus,
    scheduleInterview,
    sendMessage,
    hireApplicantAsEmployee,
  } = useWorkspace();

  const orgId = activeOrganization?.organizationId || '';
  const orgName = activeOrganization?.organizationName || 'Company';
  const apps = state.applications.filter((a) => a.organizationId === orgId);
  const jobs = state.jobs.filter((j) => j.organizationId === orgId);
  const depts = state.departments.filter((d) => d.organizationId === orgId);
  const members = state.members.filter((m) => m.organizationId === orgId);

  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [scheduleTarget, setScheduleTarget] = useState<JobApplicationRecord | null>(null);
  const [chatTarget, setChatTarget] = useState<JobApplicationRecord | null>(null);
  const [hireTarget, setHireTarget] = useState<JobApplicationRecord | null>(null);
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  // Interview form
  const [intTitle, setIntTitle] = useState('Technical & HR Screening Interview');
  const [intDate, setIntDate] = useState('2026-12-20');
  const [intTime, setIntTime] = useState('11:00');
  const [intDuration, setIntDuration] = useState(45);
  const [intMode, setIntMode] = useState<InterviewMode>('VIRTUAL');
  const [intMeetingLink, setIntMeetingLink] = useState('');
  const [intPlatform, setIntPlatform] = useState('Virtual Video Call (Jitsi Meet / Google Meet)');
  const [intInterviewer, setIntInterviewer] = useState(
    user ? `${user.firstName} ${user.lastName}` : 'HR & Tech Panel'
  );
  const [intNotes, setIntNotes] = useState(
    'Please join 5 minutes early and keep your resume/projects handy.'
  );

  // Chat state
  const [chatInput, setChatInput] = useState('');

  // Hire state
  const [hireDesignation, setHireDesignation] = useState('Software Engineer');
  const [hireDeptId, setHireDeptId] = useState(depts[0]?.id || '');
  const [hireSeniorId, setHireSeniorId] = useState(members[0]?.id || '');
  const [hirePassword, setHirePassword] = useState('Password@123');

  const filteredApps = apps.filter(
    (a) => statusFilter === 'ALL' || a.status === statusFilter
  );

  const showBanner = (msg: string) => {
    setBannerMsg(msg);
    setTimeout(() => setBannerMsg(null), 5000);
  };

  const handleScheduleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleTarget) return;
    const job = jobs.find((j) => j.id === scheduleTarget.jobId);
    const created = scheduleInterview({
      application: scheduleTarget,
      jobTitle: job?.title || 'Open Role',
      scheduledById: user?.id || 'hr',
      title: intTitle,
      date: intDate,
      time: intTime,
      durationMinutes: intDuration,
      mode: intMode,
      meetingLink: intMeetingLink,
      locationOrPlatform: intPlatform,
      interviewerName: intInterviewer,
      notes: intNotes,
    });

    setScheduleTarget(null);
    showBanner(
      `Interview scheduled for ${scheduleTarget.candidateName}! Virtual link (${created.meetingLink || created.locationOrPlatform}) sent to their Candidate Portal & Message thread.`
    );
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatTarget || !chatInput.trim() || !user) return;
    sendMessage({
      threadId: `app_${chatTarget.id}`,
      organizationId: orgId,
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName} (HR)`,
      senderRole: 'HR Manager',
      recipientUserId: chatTarget.candidateId,
      body: chatInput,
    });
    setChatInput('');
  };

  const handleHireSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hireTarget) return;
    const emp = hireApplicantAsEmployee({
      application: hireTarget,
      designation: hireDesignation,
      departmentId: hireDeptId || undefined,
      reportsToId: hireSeniorId || undefined,
      password: hirePassword,
    });
    setHireTarget(null);
    showBanner(
      `${emp.firstName} ${emp.lastName} hired and provisioned as an Employee! Login: ${emp.email} / ${hirePassword}`
    );
  };

  const buildMailtoHref = (app: JobApplicationRecord, jobTitle: string) => {
    const interview = state.interviews.find((i) => i.applicationId === app.id);
    const subject = encodeURIComponent(
      interview
        ? `Interview Invitation: ${jobTitle} at ${orgName}`
        : `Update on your application for ${jobTitle} at ${orgName}`
    );
    const body = encodeURIComponent(
      interview
        ? `Hi ${app.candidateName},\n\nWe are excited to invite you to an interview for the ${jobTitle} position at ${orgName}.\n\nInterview: ${interview.title}\nDate: ${interview.date}\nTime: ${interview.time}\nDuration: ${interview.durationMinutes} minutes\nInterviewer: ${interview.interviewerName}\n${interview.mode === 'VIRTUAL' ? `Meeting Link: ${interview.meetingLink}` : `Location: ${interview.locationOrPlatform}`}\n\nNotes: ${interview.notes}\n\nBest regards,\n${orgName} HR Team`
        : `Hi ${app.candidateName},\n\nThank you for applying for ${jobTitle} at ${orgName}. We would love to connect with you regarding next steps.\n\nBest regards,\n${orgName} HR Team`
    );
    return `mailto:${app.candidateEmail}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Candidate Pipeline, Interviews &amp; Messaging
          </h1>
          <p className="text-sm text-slate-500">
            Review student applications, schedule virtual interviews with automated email invites, and chat 1-on-1.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-xs font-semibold border border-slate-300 rounded-lg bg-white"
        >
          <option value="ALL">All Stages ({apps.length})</option>
          <option value="APPLIED">Applied</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
          <option value="OFFERED">Offered / Hired</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {bannerMsg && (
        <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold flex items-center space-x-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{bannerMsg}</span>
        </div>
      )}

      {filteredApps.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No applications yet</h3>
          <p className="text-xs text-slate-500 mt-1">
            Publish a job in <strong>Job Postings</strong> and students can apply from{' '}
            <Link to="/careers" className="text-teal-600 font-semibold hover:underline">
              /careers
            </Link>
            .
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApps.map((app) => {
            const job = jobs.find((j) => j.id === app.jobId);
            const interview = state.interviews.find((i) => i.applicationId === app.id);
            const threadCount = state.messages.filter(
              (m) => m.threadId === `app_${app.id}`
            ).length;

            return (
              <div
                key={app.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4"
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-bold text-slate-900">{app.candidateName}</h3>
                      <span className="text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full border border-teal-100">
                        {job?.title || 'Role'}
                      </span>
                      <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700">
                        {app.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-xs text-slate-500">
                      {app.candidateEmail} &bull; {app.phone || 'No phone'} &bull;{' '}
                      <strong>{app.college || 'Student'}</strong>
                    </div>
                    <p className="text-xs text-slate-600 pt-1">{app.coverLetter}</p>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {app.skills.map((s) => (
                        <span
                          key={s}
                          className="text-[11px] px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                        >
                          {s}
                        </span>
                      ))}
                      {app.resumeUrl && (
                        <a
                          href={app.resumeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] px-2 py-0.5 rounded bg-teal-50 text-teal-700 font-semibold hover:underline inline-flex items-center space-x-1"
                        >
                          <span>Resume / Portfolio</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <select
                      value={app.status}
                      onChange={(e) =>
                        updateApplicationStatus(app.id, e.target.value as ApplicationStatus)
                      }
                      className="px-2.5 py-1.5 text-xs font-semibold border border-slate-200 rounded-lg bg-slate-50"
                    >
                      <option value="APPLIED">Applied</option>
                      <option value="SHORTLISTED">Shortlisted</option>
                      <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
                      <option value="OFFERED">Offered</option>
                      <option value="REJECTED">Rejected</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => setScheduleTarget(app)}
                      className="px-3 py-1.5 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg inline-flex items-center space-x-1.5"
                    >
                      <Calendar className="w-3.5 h-3.5" />
                      <span>Schedule Interview</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setChatTarget(app)}
                      className="px-3 py-1.5 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg inline-flex items-center space-x-1.5"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message ({threadCount})</span>
                    </button>

                    <a
                      href={buildMailtoHref(app, job?.title || 'Open Role')}
                      className="px-3 py-1.5 text-xs font-semibold border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-lg inline-flex items-center space-x-1.5"
                    >
                      <Mail className="w-3.5 h-3.5" />
                      <span>Send Email</span>
                    </a>

                    {app.status !== 'OFFERED' && (
                      <button
                        type="button"
                        onClick={() => {
                          setHireDesignation(job?.title || 'Software Engineer');
                          setHireTarget(app);
                        }}
                        className="px-3 py-1.5 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg inline-flex items-center space-x-1"
                      >
                        <UserCheck className="w-3.5 h-3.5" />
                        <span>Hire</span>
                      </button>
                    )}
                  </div>
                </div>

                {interview && (
                  <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-2 text-teal-900">
                      <Video className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>
                        <strong>{interview.title}</strong> &bull; {interview.date} at {interview.time} ({interview.durationMinutes}m) &bull; Interviewer: {interview.interviewerName}
                      </span>
                    </div>
                    {interview.meetingLink && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold inline-flex items-center space-x-1 self-start"
                      >
                        <span>Join Virtual Call</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Schedule Interview Modal */}
      {scheduleTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-bold text-slate-900">Schedule Interview</h3>
                <p className="text-xs text-slate-500">
                  Candidate: {scheduleTarget.candidateName} ({scheduleTarget.candidateEmail})
                </p>
              </div>
              <button
                type="button"
                onClick={() => setScheduleTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Interview Round Title
                </label>
                <input
                  required
                  value={intTitle}
                  onChange={(e) => setIntTitle(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>

              <div className="grid grid-cols-3 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Date</label>
                  <input
                    required
                    type="date"
                    value={intDate}
                    onChange={(e) => setIntDate(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Time</label>
                  <input
                    required
                    type="time"
                    value={intTime}
                    onChange={(e) => setIntTime(e.target.value)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Duration (min)
                  </label>
                  <input
                    type="number"
                    min={15}
                    max={180}
                    value={intDuration}
                    onChange={(e) => setIntDuration(Number(e.target.value))}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mode</label>
                  <select
                    value={intMode}
                    onChange={(e) => setIntMode(e.target.value as InterviewMode)}
                    className="w-full px-2.5 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                  >
                    <option value="VIRTUAL">Virtual Video Interview</option>
                    <option value="IN_PERSON">In-Person Office</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Interviewer Name
                  </label>
                  <input
                    required
                    value={intInterviewer}
                    onChange={(e) => setIntInterviewer(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              </div>

              {intMode === 'VIRTUAL' ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Virtual Meeting Link (leave blank to auto-generate Jitsi Meet link)
                  </label>
                  <input
                    value={intMeetingLink}
                    onChange={(e) => setIntMeetingLink(e.target.value)}
                    placeholder="https://meet.google.com/... or leave blank for auto Jitsi room"
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              ) : (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Office Address / Room
                  </label>
                  <input
                    value={intPlatform}
                    onChange={(e) => setIntPlatform(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Instructions / Notes for Candidate
                </label>
                <textarea
                  rows={2}
                  value={intNotes}
                  onChange={(e) => setIntNotes(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setScheduleTarget(null)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold bg-teal-600 hover:bg-teal-700 text-white rounded-lg"
                >
                  Confirm &amp; Notify Candidate
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 1-on-1 HR <-> Candidate Conversation Modal */}
      {chatTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 flex flex-col max-h-[85vh]">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  Conversation with {chatTarget.candidateName}
                </h3>
                <p className="text-xs text-slate-500">{chatTarget.candidateEmail}</p>
              </div>
              <button
                type="button"
                onClick={() => setChatTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
              {state.messages
                .filter((m) => m.threadId === `app_${chatTarget.id}`)
                .map((m) => {
                  const isMine = m.senderRole !== 'Candidate';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                          isMine
                            ? 'bg-teal-600 text-white'
                            : 'bg-white border border-slate-200 text-slate-800'
                        }`}
                      >
                        <div className="font-bold text-[10px] opacity-80 mb-0.5">
                          {m.senderName}
                        </div>
                        <div>{m.body}</div>
                      </div>
                    </div>
                  );
                })}
              {state.messages.filter((m) => m.threadId === `app_${chatTarget.id}`).length === 0 && (
                <p className="text-center text-xs text-slate-400 py-8">
                  No messages yet. Start the conversation below!
                </p>
              )}
            </div>

            <form
              onSubmit={handleSendChat}
              className="p-3 border-t border-slate-100 flex items-center gap-2 bg-white rounded-b-2xl"
            >
              <input
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Type message to candidate..."
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
              <button
                type="submit"
                className="px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold rounded-xl inline-flex items-center space-x-1"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Hire & Onboard Modal */}
      {hireTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                Hire &amp; Onboard {hireTarget.candidateName}
              </h3>
              <button
                type="button"
                onClick={() => setHireTarget(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleHireSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Designation
                </label>
                <input
                  required
                  value={hireDesignation}
                  onChange={(e) => setHireDesignation(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Department
                </label>
                <select
                  value={hireDeptId}
                  onChange={(e) => setHireDeptId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {depts.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Reporting Senior / Manager
                </label>
                <select
                  value={hireSeniorId}
                  onChange={(e) => setHireSeniorId(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                >
                  {members.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.firstName} {m.lastName} ({m.designation})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Employee Workspace Password
                </label>
                <input
                  required
                  value={hirePassword}
                  onChange={(e) => setHirePassword(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-lg"
              >
                Confirm Hire &amp; Provision Employee Access
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
