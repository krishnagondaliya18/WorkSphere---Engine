import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';

const SectionLayout: React.FC<{ links: [string, string][] }> = ({ links }) => (
  <div className="max-w-6xl mx-auto px-3 sm:px-4 py-5">
    <nav className="flex gap-2 overflow-x-auto pb-3 mb-4">
      {links.map(([to, label]) => (
        <NavLink key={to} to={to} className={({ isActive }) => `whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full border ${isActive ? 'bg-teal-600 border-teal-600 text-white' : 'bg-white border-slate-200 text-slate-600'}`}>
          {label}
        </NavLink>
      ))}
    </nav>
    <Outlet />
  </div>
);

export const CandidateLayout = () => (
  <SectionLayout links={[['/candidate/applications', 'My applications'], ['/candidate/interviews', 'Interviews'], ['/candidate/messages', 'Recruiter messages'], ['/candidate/profile', 'CV details']]} />
);
export const RecruiterLayout = () => (
  <SectionLayout links={[['/recruiter/jobs', 'Job posts'], ['/recruiter/applicants', 'Applicants']]} />
);
