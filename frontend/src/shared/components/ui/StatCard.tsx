import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface StatCardProps {
  label: string;
  value: React.ReactNode;
  hint?: string;
  icon: LucideIcon;
  tone?: 'indigo' | 'emerald' | 'amber' | 'sky';
}

const tones = {
  indigo: 'bg-teal-50 text-teal-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  amber: 'bg-amber-50 text-amber-600',
  sky: 'bg-sky-50 text-sky-600',
};

export const StatCard: React.FC<StatCardProps> = ({ label, value, hint, icon: Icon, tone = 'indigo' }) => (
  <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
    <div className="flex items-center justify-between gap-3">
      <span className="text-xs font-semibold text-slate-500">{label}</span>
      <span className={`p-2 rounded-xl ${tones[tone]}`}>
        <Icon className="w-4 h-4" />
      </span>
    </div>
    <div className="mt-2 text-2xl font-extrabold text-slate-900 truncate">{value}</div>
    {hint && <p className="text-xs text-slate-500 mt-1 truncate">{hint}</p>}
  </div>
);
