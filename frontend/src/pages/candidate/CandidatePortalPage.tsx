import React from 'react';
import { Link } from 'react-router-dom';
import { StatusSteps } from '@/shared/components/ui/StatusSteps';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { Briefcase, Calendar, CheckCircle2, MessageSquare, Video, ExternalLink } from 'lucide-react';

export const CandidatePortalPage: React.FC = () => {
  const { user } = useAuth();
  const { state } = useWorkspace();

  const myApps = state.applications.filter(
    (a) =>
      a.candidateId === user?.id ||
      a.candidateEmail.toLowerCase() === (user?.email || '').toLowerCase()
  );
  const myInterviews = state.interviews.filter((i) =>
    myApps.some((a) => a.id === i.applicationId)
  );
  const profile = state.candidateProfiles.find(
    (c) => c.id === user?.id || c.email.toLowerCase() === (user?.email || '').toLowerCase()
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            Candidate Application Portal
          </h1>
          <p className="text-sm text-slate-500">
            Welcome, {user?.firstName || 'Student'} &bull; Track applications, virtual interviews, and HR messages
          </p>
        </div>
        <Link
          to="/careers"
          className="inline-flex items-center space-x-2 px-4 py-2 bg-teal-600 hover:bg-teal-700 text-white font-medium text-sm rounded-lg shadow-sm transition-colors self-start"
        >
          <Briefcase className="w-4 h-4" />
          <span>Browse Open Positions</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Submitted Applications
            </span>
            <Briefcase className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{myApps.length}</div>
          <p className="text-xs text-slate-500 mt-1">Active across companies</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Scheduled Interviews
            </span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-slate-900">{myInterviews.length}</div>
          <p className="text-xs text-teal-600 font-medium mt-1">
            {myInterviews.length > 0 ? 'Check meeting links below' : 'No interviews yet'}
          </p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">
              Candidate Profile
            </span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="text-2xl font-bold text-emerald-600">
            {profile?.resumeUrl || (profile?.skills?.length ?? 0) > 0 ? 'Complete' : 'Starter'}
          </div>
          <Link to="/candidate/profile" className="text-xs text-teal-600 hover:underline mt-1 block">
            Update skills &amp; resume
          </Link>
        </div>
      </div>

      {/* My Applications List */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900">My Job Applications</h2>
        {myApps.length === 0 ? (
          <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
            You haven&apos;t applied to any jobs yet.{' '}
            <Link to="/careers" className="text-teal-600 font-bold hover:underline">
              Explore open internships &amp; jobs
            </Link>
            .
          </div>
        ) : (
          myApps.map((app) => {
            const job = state.jobs.find((j) => j.id === app.jobId);
            const org = state.organizations.find((o) => o.id === app.organizationId);
            const interview = myInterviews.find((i) => i.applicationId === app.id);

            return (
              <div
                key={app.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-semibold text-teal-700">
                      {org?.name || job?.organizationName || 'Company'}
                    </span>
                    <h3 className="text-base font-bold text-slate-900">
                      {job?.title || 'Role Application'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Applied on {new Date(app.appliedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 self-start">
                    <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-50 text-teal-800 border border-teal-200">
                      {app.status.replace(/_/g, ' ')}
                    </span>
                    <Link
                      to="/candidate/messages"
                      className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold inline-flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Chat with HR</span>
                    </Link>
                  </div>
                </div>

                <StatusSteps app={app} />

                {interview && (
                  <div className="p-3 rounded-xl bg-teal-50/70 border border-teal-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="flex items-center space-x-2 text-teal-900">
                      <Video className="w-4 h-4 text-teal-600 shrink-0" />
                      <span>
                        <strong>{interview.title}</strong> &bull; {interview.date} at {interview.time} &bull; {interview.interviewerName}
                      </span>
                    </div>
                    {interview.meetingLink && (
                      <a
                        href={interview.meetingLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded-lg bg-teal-600 hover:bg-teal-700 text-white font-bold inline-flex items-center space-x-1 self-start"
                      >
                        <span>Join Virtual Interview</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
