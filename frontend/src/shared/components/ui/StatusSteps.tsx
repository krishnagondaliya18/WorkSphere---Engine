import React from 'react';
import { Check, X } from 'lucide-react';
import type { JobApplicationRecord } from '@/shared/types/workspace';

const steps = [
  ['APPLIED', 'Applied'],
  ['UNDER_REVIEW', 'Under review'],
  ['SHORTLISTED', 'Shortlisted'],
  ['INTERVIEW_SCHEDULED', 'Interview'],
  ['OFFERED', 'Offer'],
] as const;

/** Naukri-style application tracker with the recruiter's replies. */
export const StatusSteps: React.FC<{ app: JobApplicationRecord }> = ({ app }) => {
  const rejected = app.status === 'REJECTED';
  const history = app.history ?? [];
  const reached = rejected
    ? Math.max(0, ...history.map((h) => steps.findIndex(([s]) => s === h.status)))
    : steps.findIndex(([s]) => s === app.status);

  return (
    <div>
      <ol className="flex" aria-label="Application progress">
        {steps.map(([key, label], i) => (
          <li key={key} className="flex-1 flex flex-col items-center relative text-center" aria-current={i === reached ? 'step' : undefined}>
            {i > 0 && <span className={`absolute top-3 right-1/2 w-full h-0.5 ${i <= reached ? 'bg-emerald-500' : 'bg-slate-200'}`} />}
            <span className={`relative w-6 h-6 rounded-full text-[10px] font-bold flex items-center justify-center ${i <= reached ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-500'}`}>
              {i <= reached ? <Check className="w-3.5 h-3.5" /> : i + 1}
            </span>
            <span className="mt-1 text-[10px] sm:text-xs font-semibold text-slate-600">{label}</span>
          </li>
        ))}
      </ol>
      {rejected && <p className="mt-2 text-xs font-bold text-rose-600 flex items-center gap-1"><X className="w-3.5 h-3.5" /> Not selected for this role</p>}
      {history.filter((h) => h.note).map((h) => (
        <p key={h.at} className="mt-2 text-xs bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 break-words">
          <b>Recruiter reply</b> <span className="text-slate-400">{new Date(h.at).toLocaleDateString()}</span><br />{h.note}
        </p>
      ))}
    </div>
  );
};
