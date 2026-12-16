import React, { useState, useMemo } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import {
  loginLocalWorkspace,
  registerLocalCandidate,
} from '@/shared/api/localAuthFallback';
import type { JobPostingRecord, CandidateProfileRecord } from '@/shared/types/workspace';
import {
  Search,
  MapPin,
  Briefcase,
  Building2,
  Clock,
  CheckCircle2,
  X,
  ArrowRight,
  GraduationCap,
  Send,
  LogIn,
} from 'lucide-react';
import { JobInsights } from '@/shared/components/ui/JobInsights';

export const CareersPage: React.FC = () => {
  const { user, isAuthenticated, login } = useAuth();
  const { state, submitJobApplication, upsertCandidateProfile } = useWorkspace();
  const navigate = useNavigate();

  const [params] = useSearchParams();
  const [searchQuery, setSearchQuery] = useState(params.get('q') || '');
  const locationQuery = (params.get('loc') || '').trim().toLowerCase();
  const [selectedCompany, setSelectedCompany] = useState<string>('ALL');
  const [selectedType, setSelectedType] = useState<string>('ALL');
  const [selectedMode, setSelectedMode] = useState<string>('ALL');
  const [visibleCount, setVisibleCount] = useState<number>(12);
  const [selectedJob, setSelectedJob] = useState<JobPostingRecord | null>(null);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'register' | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  // Quick auth form state
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [authLastName, setAuthLastName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  // Application form state
  const existingProfile = useMemo(
    () =>
      user
        ? state.candidateProfiles.find(
            (c) => c.id === user.id || c.email.toLowerCase() === user.email.toLowerCase()
          )
        : undefined,
    [state.candidateProfiles, user]
  );

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [college, setCollege] = useState('');
  const [degree, setDegree] = useState('');
  const [graduationYear, setGraduationYear] = useState('2027');
  const [skillsText, setSkillsText] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [coverLetter, setCoverLetter] = useState('');
  const [applyError, setApplyError] = useState<string | null>(null);

  const companiesList = useMemo(() => {
    const names = Array.from(new Set(state.jobs.filter((j) => j.isOpen).map((j) => j.organizationName)));
    return names.sort();
  }, [state.jobs]);

  const openJobs = useMemo(() => {
    const allowedOrgIds = new Set(
      state.organizations.filter((o) => o.allowPublicCareers).map((o) => o.id)
    );
    return state.jobs.filter((job) => {
      if (!job.isOpen) return false;
      if (allowedOrgIds.size > 0 && !allowedOrgIds.has(job.organizationId)) return false;
      if (selectedCompany !== 'ALL' && job.organizationName !== selectedCompany) return false;
      if (selectedType !== 'ALL' && job.employmentType !== selectedType) return false;
      if (selectedMode !== 'ALL' && job.workMode !== selectedMode) return false;
      if (locationQuery && !job.location.toLowerCase().includes(locationQuery)) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches =
          job.title.toLowerCase().includes(q) ||
          job.organizationName.toLowerCase().includes(q) ||
          job.department.toLowerCase().includes(q) ||
          job.location.toLowerCase().includes(q) ||
          job.skills.some((s) => s.toLowerCase().includes(q));
        if (!matches) return false;
      }
      return true;
    });
  }, [state.jobs, state.organizations, selectedCompany, selectedType, selectedMode, searchQuery, locationQuery]);

  const [savedIds, setSavedIds] = useState<string[]>(() => {
    try {
      return JSON.parse(localStorage.getItem('worksphere_saved_jobs') || '[]');
    } catch {
      return [];
    }
  });
  const [savedOnly, setSavedOnly] = useState(false);
  const toggleSaved = (id: string) => {
    const next = savedIds.includes(id) ? savedIds.filter((s) => s !== id) : [...savedIds, id];
    setSavedIds(next);
    try {
      localStorage.setItem('worksphere_saved_jobs', JSON.stringify(next));
    } catch {
      /* storage unavailable */
    }
  };
  const listedJobs = savedOnly ? openJobs.filter((j) => savedIds.includes(j.id)) : openJobs;
  const displayedJobs = listedJobs.slice(0, visibleCount);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 4000);
  };

  const openApplyModal = (job: JobPostingRecord) => {
    setApplyError(null);
    if (user) {
      setFirstName(existingProfile?.firstName || user.firstName);
      setLastName(existingProfile?.lastName || user.lastName);
      setEmail(user.email);
      setPhone(existingProfile?.phone || '');
      setCollege(existingProfile?.college || '');
      setDegree(existingProfile?.degree || '');
      setGraduationYear(existingProfile?.graduationYear || '2027');
      setSkillsText(existingProfile?.skills?.join(', ') || '');
      setResumeUrl(existingProfile?.resumeUrl || '');
    } else {
      setFirstName('');
      setLastName('');
      setEmail('');
      setPassword('');
      setPhone('');
      setCollege('');
      setDegree('');
      setGraduationYear('2027');
      setSkillsText('');
      setResumeUrl('');
    }
    setCoverLetter('');
    setSelectedJob(job);
  };

  const handleCandidateAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      if (authModalMode === 'register') {
        const session = registerLocalCandidate({
          firstName: authFirstName,
          lastName: authLastName,
          email: authEmail,
          password: authPassword,
        });
        upsertCandidateProfile({
          id: session.user.id,
          email: session.user.email,
          firstName: session.user.firstName,
          lastName: session.user.lastName,
          phone: '',
          college: '',
          degree: '',
          graduationYear: '2027',
          skills: [],
          resumeUrl: '',
          bio: '',
        });
        login(session.accessToken, session.user, session.memberships);
        setAuthModalMode(null);
        showToast('Student account created! You can now apply directly to any role.');
      } else {
        const session = loginLocalWorkspace({ email: authEmail, password: authPassword });
        login(session.accessToken, session.user, session.memberships);
        setAuthModalMode(null);
        showToast(`Welcome back, ${session.user.firstName}!`);
      }
    } catch (err: unknown) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    }
  };

  const handleSubmitApplication = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJob) return;
    setApplyError(null);

    try {
      let activeUser = user;

      if (!activeUser) {
        if (!password || password.length < 6) {
          setApplyError('Please create a password (minimum 6 characters) for your student portal.');
          return;
        }
        const session = registerLocalCandidate({
          firstName,
          lastName,
          email,
          password,
        });
        login(session.accessToken, session.user, session.memberships);
        activeUser = session.user;
      }

      const alreadyApplied = state.applications.some(
        (a) =>
          a.jobId === selectedJob.id &&
          a.candidateEmail.toLowerCase() === (activeUser?.email || email).trim().toLowerCase()
      );

      if (alreadyApplied) {
        setApplyError('You have already applied to this position.');
        return;
      }

      const profile: CandidateProfileRecord = {
        id: activeUser.id,
        email: (activeUser.email || email).trim().toLowerCase(),
        firstName: firstName.trim() || activeUser.firstName,
        lastName: lastName.trim() || activeUser.lastName,
        phone: phone.trim(),
        college: college.trim(),
        degree: degree.trim(),
        graduationYear: graduationYear.trim(),
        skills: skillsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        resumeUrl: resumeUrl.trim(),
        bio: existingProfile?.bio || '',
      };

      upsertCandidateProfile(profile);
      submitJobApplication({
        job: selectedJob,
        candidate: profile,
        coverLetter: coverLetter.trim(),
      });

      setSelectedJob(null);
      showToast(
        `Application submitted to ${selectedJob.organizationName}! Track status & HR messages in your Candidate Portal.`
      );
    } catch (err: unknown) {
      setApplyError(
        err instanceof Error ? err.message : 'Could not submit application. Please try again.'
      );
    }
  };

  const isCandidateSignedIn = isAuthenticated && user?.roles.includes('ROLE_CANDIDATE');

  return (
    <div className="bg-slate-50 min-h-screen">
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md bg-slate-900 text-white px-4 py-3 rounded-xl shadow-xl border border-teal-500/40 flex items-center space-x-2.5 text-sm">
          <CheckCircle2 className="w-5 h-5 text-teal-400 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Hero Banner */}
      <section className="bg-gradient-to-br from-slate-900 via-slate-800 to-teal-950 text-white py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="max-w-2xl">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/30 text-teal-300 text-xs font-semibold mb-4">
                <GraduationCap className="w-4 h-4" />
                <span>WorkSphere Careers &amp; Student Hiring Portal</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                Discover Internships &amp; Full-Time Roles Across Growing Companies
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Register as a student or job seeker, apply in one click, receive virtual interview invites with email alerts, and message HR directly.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isCandidateSignedIn ? (
                <button
                  type="button"
                  onClick={() => navigate('/candidate/applications')}
                  className="px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors inline-flex items-center space-x-2 shadow-lg"
                >
                  <span>My Applications &amp; Interviews</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthModalMode('register');
                    }}
                    className="px-5 py-3 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-bold text-sm transition-colors inline-flex items-center space-x-2 shadow-lg"
                  >
                    <GraduationCap className="w-4 h-4" />
                    <span>Student / Candidate Register</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError(null);
                      setAuthModalMode('login');
                    }}
                    className="px-5 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white border border-white/20 font-semibold text-sm transition-colors inline-flex items-center space-x-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>Candidate Sign In</span>
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Search & Filters */}
          <div className="mt-8 bg-white rounded-2xl p-3 sm:p-4 shadow-xl grid grid-cols-1 md:grid-cols-5 gap-3 text-slate-800">
            <div className="md:col-span-2 relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setVisibleCount(12);
                }}
                placeholder="Search role, skill (Java, React, Python), or city..."
                className="w-full pl-10 pr-4 py-2.5 text-sm border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500"
              />
            </div>

            <select
              value={selectedCompany}
              onChange={(e) => {
                setSelectedCompany(e.target.value);
                setVisibleCount(12);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Companies ({companiesList.length})</option>
              {companiesList.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>

            <select
              value={selectedType}
              onChange={(e) => {
                setSelectedType(e.target.value);
                setVisibleCount(12);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Job Types</option>
              <option value="Internship">Internship</option>
              <option value="Full-Time">Full-Time</option>
              <option value="Contract">Contract</option>
            </select>

            <select
              value={selectedMode}
              onChange={(e) => {
                setSelectedMode(e.target.value);
                setVisibleCount(12);
              }}
              className="px-3.5 py-2.5 text-sm border border-slate-200 rounded-xl bg-white focus:outline-none focus:ring-2 focus:ring-teal-500"
            >
              <option value="ALL">All Work Modes</option>
              <option value="Remote">Remote</option>
              <option value="Hybrid">Hybrid</option>
              <option value="On-site">On-site</option>
            </select>
          </div>
        </div>
      </section>

      {/* Job Listings */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Showing {displayedJobs.length} of {listedJobs.length} Open Positions ({companiesList.length} Companies)
          </h2>
          <button
            type="button"
            onClick={() => setSavedOnly(!savedOnly)}
            aria-pressed={savedOnly}
            className={`text-xs font-bold px-3 py-2 rounded-lg border ${savedOnly ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-300'}`}
          >
            Saved jobs ({savedIds.length})
          </button>
          <p className="text-xs text-slate-500">
            Looking to connect with recruiters?{' '}
            <Link to="/network" className="text-teal-600 font-semibold hover:underline">
              Explore Talent &amp; Recruiter Profiles
            </Link>
          </p>
        </div>

        {listedJobs.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No matching jobs found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Try clearing your search filters or check back soon for new company openings.
            </p>
          </div>
        ) : (
          <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedJobs.map((job) => {
              const hasApplied =
                user &&
                state.applications.some(
                  (a) =>
                    a.jobId === job.id &&
                    a.candidateEmail.toLowerCase() === user.email.toLowerCase()
                );

              return (
                <div
                  key={job.id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <span className="inline-flex items-center space-x-1.5 text-xs font-semibold text-teal-700 bg-teal-50 px-2.5 py-1 rounded-full border border-teal-100">
                        <Building2 className="w-3.5 h-3.5" />
                        <span>{job.organizationName}</span>
                      </span>
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
                        {job.employmentType}
                      </span>
                    </div>

                    <h3 className="text-lg font-bold text-slate-900 leading-snug">{job.title}</h3>
                    <p className="text-xs text-slate-500 mt-1">{job.department}</p>

                    <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-600">
                      <span className="inline-flex items-center space-x-1">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        <span>
                          {job.location} ({job.workMode})
                        </span>
                      </span>
                      <span className="inline-flex items-center space-x-1">
                        <Clock className="w-3.5 h-3.5 text-slate-400" />
                        <span>{job.experienceLevel}</span>
                      </span>
                    </div>

                    <p className="mt-3 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                      {job.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {job.skills.map((skill) => (
                        <span
                          key={skill}
                          className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-slate-100 text-slate-700"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                    <JobInsights job={job} />
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between gap-3">
                    <div>
                      <div className="text-[11px] text-slate-400 uppercase font-semibold">
                        Compensation
                      </div>
                      <div className="text-xs font-bold text-slate-800">{job.salaryRange}</div>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleSaved(job.id)}
                      aria-pressed={savedIds.includes(job.id)}
                      className="ml-auto px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50"
                    >
                      {savedIds.includes(job.id) ? 'Saved ✓' : 'Save'}
                    </button>

                    {hasApplied ? (
                      <Link
                        to="/candidate/applications"
                        className="px-4 py-2 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold inline-flex items-center space-x-1.5"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Applied (Track)</span>
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openApplyModal(job)}
                        className="px-4 py-2 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-bold transition-colors inline-flex items-center space-x-1.5 shadow-sm"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
          {displayedJobs.length < listedJobs.length && (
            <div className="mt-8 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 18)}
                className="px-6 py-3 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-bold text-sm shadow-sm transition-colors"
              >
                Load More Jobs ({listedJobs.length - displayedJobs.length} remaining)
              </button>
            </div>
          )}
          </>
        )}
      </section>

      {/* Candidate Auth Modal */}
      {authModalMode && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900">
                {authModalMode === 'register'
                  ? 'Student / Candidate Registration'
                  : 'Candidate Sign In'}
              </h3>
              <button
                type="button"
                onClick={() => setAuthModalMode(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {authError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {authError}
              </div>
            )}

            <form onSubmit={handleCandidateAuthSubmit} className="space-y-3.5">
              {authModalMode === 'register' && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      First Name
                    </label>
                    <input
                      required
                      value={authFirstName}
                      onChange={(e) => setAuthFirstName(e.target.value)}
                      placeholder="Neha"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Last Name
                    </label>
                    <input
                      required
                      value={authLastName}
                      onChange={(e) => setAuthLastName(e.target.value)}
                      placeholder="Desai"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email Address
                </label>
                <input
                  required
                  type="email"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="student@college.edu"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                <input
                  required
                  type="password"
                  minLength={6}
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white font-semibold text-sm transition-colors"
              >
                {authModalMode === 'register' ? 'Create Student Account' : 'Sign In'}
              </button>
            </form>

            <div className="mt-4 text-center text-xs text-slate-500">
              {authModalMode === 'register' ? (
                <>
                  Already registered?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('login')}
                    className="text-teal-600 font-semibold hover:underline"
                  >
                    Sign In
                  </button>
                </>
              ) : (
                <>
                  New student?{' '}
                  <button
                    type="button"
                    onClick={() => setAuthModalMode('register')}
                    className="text-teal-600 font-semibold hover:underline"
                  >
                    Register free
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Job Application Modal */}
      {selectedJob && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 my-8">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <span className="text-xs font-semibold text-teal-600">
                  {selectedJob.organizationName} &bull; {selectedJob.employmentType}
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                  Apply for {selectedJob.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedJob(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {applyError && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {applyError}
              </div>
            )}

            <form onSubmit={handleSubmitApplication} className="space-y-3.5">
              {!user && (
                <div className="p-3 rounded-xl bg-teal-50 border border-teal-100 text-xs text-teal-900">
                  Applying creates your free Student / Candidate account automatically so you can track interview invites and chat with HR.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    First Name *
                  </label>
                  <input
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Last Name *
                  </label>
                  <input
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Email *
                  </label>
                  <input
                    required
                    type="email"
                    disabled={Boolean(user)}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@email.com"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg disabled:bg-slate-100 focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                {!user ? (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Create Password *
                    </label>
                    <input
                      required
                      type="password"
                      minLength={6}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                )}
              </div>

              {!user && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Phone Number *
                    </label>
                    <input
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Graduation Year
                    </label>
                    <input
                      value={graduationYear}
                      onChange={(e) => setGraduationYear(e.target.value)}
                      placeholder="2027"
                      className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                    />
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    College / University *
                  </label>
                  <input
                    required
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    placeholder="e.g. VNSGU, Surat"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Degree / Stream *
                  </label>
                  <input
                    required
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    placeholder="e.g. BCA / MCA / B.Tech"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Skills (comma separated) *
                  </label>
                  <input
                    required
                    value={skillsText}
                    onChange={(e) => setSkillsText(e.target.value)}
                    placeholder="Java, React, SQL, Python"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Resume / Portfolio URL
                  </label>
                  <input
                    value={resumeUrl}
                    onChange={(e) => setResumeUrl(e.target.value)}
                    placeholder="https://drive.google.com/... or GitHub"
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Why are you a great fit? *
                </label>
                <textarea
                  required
                  rows={3}
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  placeholder="Briefly share your projects, internship readiness, or relevant experience..."
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedJob(null)}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-xl inline-flex items-center space-x-2 shadow-sm"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Application</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
