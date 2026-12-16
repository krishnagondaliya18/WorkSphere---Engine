import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ArrowRight, Building2 } from 'lucide-react';
import { useWorkspace } from '@/shared/store/workspaceStore';

const card = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm';

const journey = [
  ['Build your profile', 'Add skills, education and projects.'],
  ['Apply to jobs', 'Search roles and apply in one step.'],
  ['Interview', 'HR shortlists and schedules your interview.'],
  ['Join the company', 'HR hires you into the company workspace.'],
  ['Do the work', 'Get tasks, send daily reports, get feedback.'],
];

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();
  const { state } = useWorkspace();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('');

  const openJobs = state.jobs.filter((j) => j.isOpen);
  const companies = useMemo(() => {
    const counts = new Map<string, number>();
    state.jobs.filter((j) => j.isOpen).forEach((j) =>
      counts.set(j.organizationName, (counts.get(j.organizationName) || 0) + 1));
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8);
  }, [state.jobs]);
  const skills = useMemo(() => {
    const counts = new Map<string, number>();
    state.jobs.filter((j) => j.isOpen).forEach((j) =>
      j.skills.forEach((s) => counts.set(s, (counts.get(s) || 0) + 1)));
    return [...counts].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([s]) => s);
  }, [state.jobs]);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/careers?${new URLSearchParams({ q: q.trim(), loc: loc.trim() })}`);
  };

  return (
    <div>
      <section className="bg-gradient-to-br from-teal-800 via-teal-700 to-violet-700 text-white px-4 py-16 sm:py-24 text-center">
        <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">Find your job. Then do your work here.</h1>
        <p className="mt-4 text-teal-100 max-w-2xl mx-auto">
          Jobs, professional network and company workspace in one place.
        </p>
        <form onSubmit={search} className="mt-8 max-w-3xl mx-auto bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xl text-slate-800">
          <label className="flex-1 flex items-center gap-2 px-3">
            <Search className="w-4 h-4 text-slate-400" />
            <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Job title, skill or company"
              placeholder="Job title, skill or company" className="w-full py-2.5 text-sm outline-none" />
          </label>
          <label className="flex-1 flex items-center gap-2 px-3 sm:border-l border-slate-200">
            <MapPin className="w-4 h-4 text-slate-400" />
            <input value={loc} onChange={(e) => setLoc(e.target.value)} aria-label="Location"
              placeholder="Location, e.g. Pune" className="w-full py-2.5 text-sm outline-none" />
          </label>
          <button className="bg-teal-600 hover:bg-teal-700 text-white font-bold text-sm rounded-xl px-7 py-3">Search jobs</button>
        </form>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {skills.map((s) => (
            <Link key={s} to={`/careers?q=${encodeURIComponent(s)}`}
              className="text-xs font-semibold border border-white/30 rounded-full px-3 py-1.5 hover:bg-white/15">{s}</Link>
          ))}
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 py-12 space-y-14">
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-2xl font-extrabold text-slate-900">Latest jobs</h2>
            <Link to="/careers" className="text-sm font-bold text-teal-700 flex items-center gap-1">
              All {openJobs.length} jobs <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {openJobs.slice(0, 6).map((j) => (
              <Link key={j.id} to={`/careers?q=${encodeURIComponent(j.title)}`} className={`${card} p-5 hover:border-teal-400`}>
                <p className="font-bold text-slate-900">{j.title}</p>
                <p className="text-xs text-slate-500 mt-1">{j.organizationName}</p>
                <p className="text-xs text-slate-600 mt-3">{j.location} &bull; {j.workMode} &bull; {j.experienceLevel}</p>
                <p className="text-xs font-bold text-emerald-700 mt-1">{j.salaryRange}</p>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-slate-900">Companies hiring</h2>
          <div className="mt-5 grid gap-4 grid-cols-2 lg:grid-cols-4">
            {companies.map(([name, n]) => (
              <Link key={name} to={`/careers?q=${encodeURIComponent(name)}`} className={`${card} p-4 flex items-center gap-3 hover:border-teal-400`}>
                <Building2 className="w-8 h-8 p-1.5 rounded-lg bg-teal-50 text-teal-600 shrink-0" />
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-slate-900 truncate">{name}</span>
                  <span className="block text-xs text-slate-500">{n} open</span>
                </span>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-extrabold text-slate-900">From application to daily work</h2>
          <ol className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
            {journey.map(([title, text], i) => (
              <li key={title} className={`${card} p-4`}>
                <span className="w-8 h-8 rounded-full bg-teal-600 text-white text-sm font-bold flex items-center justify-center">{i + 1}</span>
                <p className="mt-3 text-sm font-bold text-slate-900">{title}</p>
                <p className="text-xs text-slate-500 mt-1">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3 justify-center">
            <Link to="/login" className="bg-teal-600 text-white font-bold text-sm rounded-xl px-6 py-3">Sign in</Link>
            <Link to="/register" className="border border-slate-300 bg-white font-bold text-sm rounded-xl px-6 py-3">Register your company</Link>
          </div>
        </section>
      </div>
    </div>
  );
};
