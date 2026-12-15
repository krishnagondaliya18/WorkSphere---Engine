import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type { PublicProfileRecord } from '@/shared/types/workspace';
import {
  Search,
  MapPin,
  Building2,
  GraduationCap,
  Briefcase,
  UserPlus,
  UserCheck,
  MessageSquare,
  ExternalLink,
  X,
  Send,
  Users,
  Sparkles,
  Mail,
} from 'lucide-react';

export const ProfilesPage: React.FC = () => {
  const { user } = useAuth();
  const { state, toggleConnectProfile, sendMessage } = useWorkspace();

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<string>('ALL');
  const [badgeFilter, setBadgeFilter] = useState<string>('ALL');
  const [locationFilter, setLocationFilter] = useState<string>('ALL');
  const [selectedProfile, setSelectedProfile] = useState<PublicProfileRecord | null>(null);
  const [chatProfile, setChatProfile] = useState<PublicProfileRecord | null>(null);
  const [messageBody, setMessageBody] = useState('');
  const [toast, setToast] = useState<string | null>(null);

  const locations = useMemo(() => {
    const set = new Set(state.publicProfiles.map((p) => p.location));
    return Array.from(set).sort();
  }, [state.publicProfiles]);

  const filteredProfiles = useMemo(() => {
    return state.publicProfiles.filter((p) => {
      if (category !== 'ALL' && p.category !== category) return false;
      if (badgeFilter !== 'ALL' && p.badge !== badgeFilter) return false;
      if (locationFilter !== 'ALL' && p.location !== locationFilter) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const fullName = `${p.firstName} ${p.lastName}`.toLowerCase();
        const match =
          fullName.includes(q) ||
          p.headline.toLowerCase().includes(q) ||
          p.currentCompanyOrCollege.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q) ||
          p.about.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q));
        if (!match) return false;
      }
      return true;
    });
  }, [state.publicProfiles, category, badgeFilter, locationFilter, query]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3500);
  };

  const handleSendDirectMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatProfile || !messageBody.trim()) return;
    const senderId = user?.id || 'guest-visitor';
    const senderName = user ? `${user.firstName} ${user.lastName}` : 'WorkSphere Visitor';
    sendMessage({
      threadId: `profile_${chatProfile.id}`,
      organizationId: 'public-network',
      senderId,
      senderName,
      senderRole: user?.roles[0]?.replace('ROLE_', '') || 'Member',
      recipientUserId: chatProfile.id,
      body: messageBody,
    });
    setMessageBody('');
    showToast(`Message sent to ${chatProfile.firstName} ${chatProfile.lastName}!`);
  };

  const badgeStyle = (badge: PublicProfileRecord['badge']) => {
    switch (badge) {
      case 'OPEN_TO_WORK':
        return {
          label: 'Open to Work',
          cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        };
      case 'HIRING':
        return {
          label: 'Actively Hiring',
          cls: 'bg-teal-50 text-teal-800 border-teal-200',
        };
      case 'MENTOR':
        return {
          label: 'Team Lead & Mentor',
          cls: 'bg-indigo-50 text-indigo-700 border-indigo-200',
        };
      default:
        return {
          label: 'Verified Member',
          cls: 'bg-slate-100 text-slate-700 border-slate-200',
        };
    }
  };

  return (
    <div className="bg-slate-50 min-h-screen">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-teal-500/40 text-xs font-semibold">
          {toast}
        </div>
      )}

      {/* Search Hero */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white py-10 sm:py-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-3">
                <Users className="w-3.5 h-3.5" />
                <span>WorkSphere Talent &amp; Professional Network</span>
              </div>
              <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
                Discover Students, Engineers, HR Recruiters &amp; Managers
              </h1>
              <p className="mt-2 text-sm text-slate-300 max-w-2xl">
                Search verified professional profiles by skill, role, college, or company — connect, inspect experience &amp; education, or send direct messages.
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <Link
                to="/careers"
                className="px-4 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-xs sm:text-sm transition-colors"
              >
                Browse 130+ Job Openings
              </Link>
            </div>
          </div>

          {/* Search & Filter Bar */}
          <div className="mt-7 bg-white rounded-2xl p-3 sm:p-4 shadow-xl grid grid-cols-1 md:grid-cols-4 gap-3 text-slate-800">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name, skill (Java, React, SQL), company, or college..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <select
              value={badgeFilter}
              onChange={(e) => setBadgeFilter(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Availability Status</option>
              <option value="OPEN_TO_WORK">Open to Work</option>
              <option value="HIRING">Actively Hiring</option>
              <option value="MENTOR">Team Leads &amp; Mentors</option>
              <option value="VERIFIED">Verified Professionals</option>
            </select>

            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Locations</option>
              {locations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          {/* Category Pills */}
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              { id: 'ALL', label: 'All Profiles' },
              { id: 'STUDENT', label: 'Students & Freshers' },
              { id: 'DEVELOPER', label: 'Software Engineers' },
              { id: 'HR_RECRUITER', label: 'HR Recruiters' },
              { id: 'MANAGER', label: 'Managers & Tech Leads' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setCategory(tab.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  category === tab.id
                    ? 'bg-teal-500 text-slate-950'
                    : 'bg-white/10 text-slate-200 hover:bg-white/20'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Profiles Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-bold text-slate-900">
            Showing {filteredProfiles.length} Professional Profile
            {filteredProfiles.length !== 1 ? 's' : ''}
          </h2>
          <span className="text-xs text-slate-500">
            Connected: <strong>{state.connectedProfileIds.length}</strong>
          </span>
        </div>

        {filteredProfiles.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No profiles match your search</h3>
            <p className="text-xs text-slate-500 mt-1">
              Try searching for skills like Java, React, Python, SQL, or clear filters.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProfiles.map((prof) => {
              const isConnected = state.connectedProfileIds.includes(prof.id);
              const badgeInfo = badgeStyle(prof.badge);
              const initials = `${prof.firstName[0] || ''}${prof.lastName[0] || ''}`.toUpperCase();

              return (
                <div
                  key={prof.id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition-all overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    {/* LinkedIn-style Mini Cover Banner */}
                    <div className="h-16 bg-gradient-to-r from-teal-700 via-teal-600 to-slate-800 relative">
                      <span
                        className={`absolute top-2.5 right-3 text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${badgeInfo.cls}`}
                      >
                        {badgeInfo.label}
                      </span>
                    </div>

                    <div className="px-5 pb-5">
                      <div className="-mt-8 mb-3 flex items-end justify-between">
                        <div className="w-16 h-16 rounded-2xl bg-white p-1 shadow-md border border-slate-200">
                          <div className="w-full h-full rounded-xl bg-teal-600 text-white font-extrabold text-lg flex items-center justify-center">
                            {initials}
                          </div>
                        </div>
                        <span className="text-[11px] font-semibold text-slate-500">
                          {prof.connectionsCount}+ connections
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => setSelectedProfile(prof)}
                        className="text-left group"
                      >
                        <h3 className="text-lg font-bold text-slate-900 group-hover:text-teal-700 transition-colors">
                          {prof.firstName} {prof.lastName}
                        </h3>
                      </button>

                      <p className="text-xs font-medium text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                        {prof.headline}
                      </p>

                      <div className="mt-3 space-y-1 text-[11px] text-slate-500">
                        <div className="flex items-center space-x-1.5">
                          <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{prof.currentCompanyOrCollege}</span>
                        </div>
                        <div className="flex items-center space-x-1.5">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span>{prof.location}</span>
                        </div>
                      </div>

                      <div className="mt-3.5 flex flex-wrap gap-1.5">
                        {prof.skills.slice(0, 5).map((s) => (
                          <span
                            key={s}
                            className="text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700"
                          >
                            {s}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => toggleConnectProfile(prof.id)}
                      className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold inline-flex items-center justify-center space-x-1.5 transition-colors ${
                        isConnected
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-teal-600 hover:bg-teal-700 text-white'
                      }`}
                    >
                      {isConnected ? (
                        <>
                          <UserCheck className="w-3.5 h-3.5" />
                          <span>Connected</span>
                        </>
                      ) : (
                        <>
                          <UserPlus className="w-3.5 h-3.5" />
                          <span>Connect</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => setChatProfile(prof)}
                      className="py-2 px-3 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700 inline-flex items-center space-x-1"
                    >
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>Message</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedProfile(prof)}
                      className="py-2 px-3 rounded-xl text-xs font-semibold bg-white border border-slate-200 hover:bg-slate-100 text-slate-700"
                    >
                      View
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Full LinkedIn-Style Profile Detail Modal */}
      {selectedProfile && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 overflow-hidden my-8">
            <div className="h-28 bg-gradient-to-r from-slate-900 via-teal-800 to-teal-600 relative">
              <button
                type="button"
                onClick={() => setSelectedProfile(null)}
                className="absolute top-3 right-3 p-1.5 rounded-lg bg-black/30 text-white hover:bg-black/50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-6 pb-6">
              <div className="-mt-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
                <div className="w-20 h-20 rounded-2xl bg-white p-1.5 shadow-lg border border-slate-200">
                  <div className="w-full h-full rounded-xl bg-teal-600 text-white font-extrabold text-2xl flex items-center justify-center">
                    {selectedProfile.firstName[0]}
                    {selectedProfile.lastName[0]}
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleConnectProfile(selectedProfile.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold inline-flex items-center space-x-1.5 ${
                      state.connectedProfileIds.includes(selectedProfile.id)
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-teal-600 text-white hover:bg-teal-700'
                    }`}
                  >
                    <UserPlus className="w-3.5 h-3.5" />
                    <span>
                      {state.connectedProfileIds.includes(selectedProfile.id)
                        ? 'Connected'
                        : 'Connect'}
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setChatProfile(selectedProfile);
                      setSelectedProfile(null);
                    }}
                    className="px-4 py-2 rounded-xl text-xs font-semibold border border-slate-300 hover:bg-slate-50 text-slate-700 inline-flex items-center space-x-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Message</span>
                  </button>
                  <a
                    href={`mailto:${selectedProfile.email}`}
                    className="px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-300 hover:bg-slate-50 text-slate-700 inline-flex items-center space-x-1.5"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email</span>
                  </a>
                </div>
              </div>

              <h2 className="text-2xl font-bold text-slate-900">
                {selectedProfile.firstName} {selectedProfile.lastName}
              </h2>
              <p className="text-sm text-slate-700 mt-1">{selectedProfile.headline}</p>
              <p className="text-xs text-slate-500 mt-1.5">
                {selectedProfile.currentCompanyOrCollege} &bull; {selectedProfile.location} &bull;{' '}
                <span className="text-teal-700 font-semibold">
                  {selectedProfile.connectionsCount} connections
                </span>
              </p>

              {/* About */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
                  About
                </h3>
                <p className="text-sm text-slate-700 leading-relaxed">{selectedProfile.about}</p>
              </div>

              {/* Experience */}
              {selectedProfile.experience.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center space-x-1.5">
                    <Briefcase className="w-3.5 h-3.5" />
                    <span>Experience</span>
                  </h3>
                  <div className="space-y-3">
                    {selectedProfile.experience.map((exp, i) => (
                      <div key={i} className="bg-slate-50 p-3 rounded-xl border border-slate-100">
                        <div className="text-sm font-bold text-slate-900">{exp.title}</div>
                        <div className="text-xs text-teal-700 font-semibold">
                          {exp.company} &bull; {exp.duration}
                        </div>
                        <p className="text-xs text-slate-600 mt-1">{exp.description}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Education */}
              {selectedProfile.education.length > 0 && (
                <div className="mt-5 pt-4 border-t border-slate-100">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2.5 flex items-center space-x-1.5">
                    <GraduationCap className="w-3.5 h-3.5" />
                    <span>Education</span>
                  </h3>
                  <div className="space-y-2">
                    {selectedProfile.education.map((edu, i) => (
                      <div key={i} className="text-xs">
                        <span className="font-bold text-slate-900">{edu.institution}</span> &mdash;{' '}
                        <span className="text-slate-600">
                          {edu.degree} ({edu.year})
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Skills & Links */}
              <div className="mt-5 pt-4 border-t border-slate-100">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center space-x-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Top Skills</span>
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {selectedProfile.skills.map((s) => (
                    <span
                      key={s}
                      className="text-xs font-medium px-2.5 py-1 rounded-lg bg-teal-50 text-teal-800 border border-teal-100"
                    >
                      {s}
                    </span>
                  ))}
                </div>
                {(selectedProfile.githubUrl || selectedProfile.portfolioUrl) && (
                  <div className="mt-3 flex flex-wrap gap-3">
                    {selectedProfile.githubUrl && (
                      <a
                        href={selectedProfile.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center space-x-1"
                      >
                        <span>GitHub Profile</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                    {selectedProfile.portfolioUrl && (
                      <a
                        href={selectedProfile.portfolioUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-xs font-bold text-teal-700 hover:underline inline-flex items-center space-x-1"
                      >
                        <span>Resume / Portfolio</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Direct Message Modal */}
      {chatProfile && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  Message {chatProfile.firstName} {chatProfile.lastName}
                </h3>
                <p className="text-[11px] text-slate-500 truncate max-w-xs">
                  {chatProfile.headline}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setChatProfile(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 bg-slate-50 max-h-60 overflow-y-auto space-y-2">
              {state.messages
                .filter((m) => m.threadId === `profile_${chatProfile.id}`)
                .map((m) => (
                  <div key={m.id} className="bg-white p-3 rounded-xl border border-slate-200 text-xs">
                    <div className="font-bold text-teal-700 text-[11px]">{m.senderName}</div>
                    <div className="text-slate-700 mt-0.5">{m.body}</div>
                  </div>
                ))}
              {state.messages.filter((m) => m.threadId === `profile_${chatProfile.id}`).length ===
                0 && (
                <p className="text-center text-xs text-slate-400 py-6">
                  Start a professional conversation with {chatProfile.firstName}.
                </p>
              )}
            </div>

            <form
              onSubmit={handleSendDirectMessage}
              className="p-3 border-t border-slate-100 flex items-center gap-2"
            >
              <input
                required
                value={messageBody}
                onChange={(e) => setMessageBody(e.target.value)}
                placeholder={`Write a message to ${chatProfile.firstName}...`}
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
