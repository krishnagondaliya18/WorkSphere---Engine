import React, { useState } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import {
  Calendar,
  ExternalLink,
  MessageSquare,
  Send,
  Video,
  CheckCircle2,
  MapPin,
} from 'lucide-react';

/* -------------------------------------------------------------------------- */
/* 1. CANDIDATE INTERVIEW SCHEDULE PAGE                                       */
/* -------------------------------------------------------------------------- */
export const CandidateInterviewsPage: React.FC = () => {
  const { user } = useAuth();
  const { state } = useWorkspace();

  const myApps = state.applications.filter(
    (a) =>
      a.candidateId === user?.id ||
      a.candidateEmail.toLowerCase() === (user?.email || '').toLowerCase()
  );
  const interviews = state.interviews.filter((i) =>
    myApps.some((a) => a.id === i.applicationId)
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Interview Schedule</h1>
        <p className="text-sm text-slate-500">
          Join virtual video interviews and review round instructions from company HR teams.
        </p>
      </div>

      {interviews.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
          No interviews scheduled yet. When HR schedules an interview, it will appear here with the meeting link.
        </div>
      ) : (
        <div className="space-y-4">
          {interviews.map((intv) => {
            const job = state.jobs.find((j) => j.id === intv.jobId);
            const org = state.organizations.find((o) => o.id === intv.organizationId);
            return (
              <div
                key={intv.id}
                className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-bold text-teal-700 bg-teal-50 px-2.5 py-0.5 rounded-full">
                      {org?.name || 'Company'}
                    </span>
                    <span className="text-xs text-slate-500">{job?.title || 'Role'}</span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900">{intv.title}</h3>
                  <div className="flex flex-wrap gap-4 text-xs text-slate-600">
                    <span className="inline-flex items-center space-x-1">
                      <Calendar className="w-4 h-4 text-teal-600" />
                      <span>
                        {intv.date} at {intv.time} ({intv.durationMinutes} mins)
                      </span>
                    </span>
                    <span className="inline-flex items-center space-x-1">
                      {intv.mode === 'VIRTUAL' ? (
                        <Video className="w-4 h-4 text-teal-600" />
                      ) : (
                        <MapPin className="w-4 h-4 text-teal-600" />
                      )}
                      <span>{intv.locationOrPlatform}</span>
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Interviewer: <strong>{intv.interviewerName}</strong>
                  </p>
                  {intv.notes && (
                    <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-100 mt-2">
                      {intv.notes}
                    </p>
                  )}
                </div>

                {intv.meetingLink && (
                  <a
                    href={intv.meetingLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-5 py-3 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-xl inline-flex items-center space-x-2 shadow-sm shrink-0 self-start"
                  >
                    <Video className="w-4 h-4" />
                    <span>Join Virtual Interview</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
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
/* 2. CANDIDATE <-> HR CONVERSATION PAGE                                      */
/* -------------------------------------------------------------------------- */
export const CandidateMessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { state, sendMessage } = useWorkspace();

  const myApps = state.applications.filter(
    (a) =>
      a.candidateId === user?.id ||
      a.candidateEmail.toLowerCase() === (user?.email || '').toLowerCase()
  );

  const [selectedAppId, setSelectedAppId] = useState(myApps[0]?.id || '');
  const [replyText, setReplyText] = useState('');

  const activeApp = myApps.find((a) => a.id === selectedAppId) || myApps[0];
  const activeMessages = activeApp
    ? state.messages.filter((m) => m.threadId === `app_${activeApp.id}`)
    : [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeApp || !replyText.trim() || !user) return;
    const hrRecipient = state.members.find(
      (m) =>
        m.organizationId === activeApp.organizationId &&
        (m.role === 'ROLE_HR_MANAGER' || m.role === 'ROLE_COMPANY_OWNER')
    );

    sendMessage({
      threadId: `app_${activeApp.id}`,
      organizationId: activeApp.organizationId,
      senderId: user.id,
      senderName: `${user.firstName} ${user.lastName}`,
      senderRole: 'Candidate',
      recipientUserId: hrRecipient?.id,
      body: replyText,
    });
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">HR Messages</h1>
        <p className="text-sm text-slate-500">
          Direct conversations with hiring managers and HR teams for your applications.
        </p>
      </div>

      {myApps.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-400">
          Apply to a role on /careers to start chatting with company HR teams.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm h-fit">
            <div className="px-4 py-3 border-b border-slate-100 text-xs font-bold uppercase text-slate-500">
              Application Threads
            </div>
            <div className="divide-y divide-slate-100">
              {myApps.map((app) => {
                const job = state.jobs.find((j) => j.id === app.jobId);
                const org = state.organizations.find((o) => o.id === app.organizationId);
                return (
                  <button
                    key={app.id}
                    type="button"
                    onClick={() => setSelectedAppId(app.id)}
                    className={`w-full text-left p-4 hover:bg-slate-50 transition-colors ${
                      activeApp?.id === app.id ? 'bg-teal-50/70' : ''
                    }`}
                  >
                    <div className="text-xs font-bold text-teal-700">
                      {org?.name || job?.organizationName || 'Company'}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mt-0.5">
                      {job?.title || 'Application'}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm flex flex-col min-h-[420px]">
            <div className="px-5 py-3.5 border-b border-slate-100 flex items-center space-x-2">
              <MessageSquare className="w-4 h-4 text-teal-600" />
              <span className="text-sm font-bold text-slate-900">
                {activeApp
                  ? state.jobs.find((j) => j.id === activeApp.jobId)?.title || 'HR Thread'
                  : 'Conversation'}
              </span>
            </div>

            <div className="flex-1 p-4 space-y-3 overflow-y-auto bg-slate-50">
              {activeMessages.length === 0 ? (
                <p className="text-center text-xs text-slate-400 py-12">
                  No messages in this thread yet. Say hello to the HR team!
                </p>
              ) : (
                activeMessages.map((m) => {
                  const isMine = m.senderRole === 'Candidate';
                  return (
                    <div
                      key={m.id}
                      className={`flex flex-col ${isMine ? 'items-end' : 'items-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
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
                })
              )}
            </div>

            <form
              onSubmit={handleSend}
              className="p-3 border-t border-slate-100 flex items-center gap-2"
            >
              <input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a message to company HR..."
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
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* 3. CANDIDATE PROFILE & CV PAGE                                             */
/* -------------------------------------------------------------------------- */
export const CandidateProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { state, upsertCandidateProfile } = useWorkspace();

  const existing = state.candidateProfiles.find(
    (c) => c.id === user?.id || c.email.toLowerCase() === (user?.email || '').toLowerCase()
  );

  const [firstName, setFirstName] = useState(existing?.firstName || user?.firstName || '');
  const [lastName, setLastName] = useState(existing?.lastName || user?.lastName || '');
  const [phone, setPhone] = useState(existing?.phone || '');
  const [college, setCollege] = useState(existing?.college || '');
  const [degree, setDegree] = useState(existing?.degree || '');
  const [graduationYear, setGraduationYear] = useState(existing?.graduationYear || '2027');
  const [skillsText, setSkillsText] = useState(existing?.skills?.join(', ') || '');
  const [resumeUrl, setResumeUrl] = useState(existing?.resumeUrl || '');
  const [bio, setBio] = useState(existing?.bio || '');
  const [saved, setSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    upsertCandidateProfile({
      id: user.id,
      email: user.email,
      firstName,
      lastName,
      phone,
      college,
      degree,
      graduationYear,
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      resumeUrl,
      bio,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Candidate Profile &amp; Resume</h1>
        <p className="text-sm text-slate-500">
          Keep your student details and resume link updated for quick 1-click job applications.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">First Name</label>
            <input
              required
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Last Name</label>
            <input
              required
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Phone</label>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Graduation Year
            </label>
            <input
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              College / University
            </label>
            <input
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">Degree</label>
            <input
              value={degree}
              onChange={(e) => setDegree(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Skills (comma separated)
          </label>
          <input
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
            placeholder="Java, Spring Boot, React, SQL"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Resume / Portfolio URL
          </label>
          <input
            value={resumeUrl}
            onChange={(e) => setResumeUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">Bio / Summary</label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg"
          />
        </div>

        <div className="flex items-center justify-between pt-2">
          {saved ? (
            <span className="text-xs font-semibold text-emerald-600 inline-flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>Candidate profile saved!</span>
            </span>
          ) : (
            <span />
          )}
          <button
            type="submit"
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white text-sm font-bold rounded-lg"
          >
            Save Profile
          </button>
        </div>
      </form>
    </div>
  );
};
