import React from 'react';
import { Link } from 'react-router-dom';
import { Clock, Route, Target } from 'lucide-react';
import { useSocial } from '@/shared/social/socialStore';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { referralPath, replyTime, skillGap } from '@/shared/social/insights';
import type { JobPostingRecord } from '@/shared/types/workspace';

/** Skill match, referral path and recruiter response time for one job. */
export const JobInsights: React.FC<{ job: JobPostingRecord }> = ({ job }) => {
  const { me, people, paths } = useSocial();
  const { state } = useWorkspace();
  const reply = replyTime(state.applications, job.organizationId);
  const cv = state.candidateProfiles.find((c) => c.email.toLowerCase() === me?.email);
  const gap = me ? skillGap([...me.skills, ...(cv?.skills ?? [])], job, state.jobs) : null;
  const path = me ? referralPath(paths, people, job.organizationName) : null;

  return (
    <div className="mt-4 space-y-2 text-xs">
      {gap && job.skills.length > 0 && (
        <div>
          <p className="flex items-center gap-1.5 font-bold text-slate-700">
            <Target className="w-3.5 h-3.5 text-teal-600" /> {gap.percent}% skill match
          </p>
          <div className="h-1.5 rounded-full bg-slate-200 mt-1" role="progressbar" aria-valuenow={gap.percent} aria-valuemin={0} aria-valuemax={100} aria-label="Skill match">
            <div className={`h-full rounded-full ${gap.percent >= 60 ? 'bg-emerald-500' : 'bg-amber-500'}`} style={{ width: `${gap.percent}%` }} />
          </div>
          {gap.missing.length > 0 && (
            <p className="mt-1 text-slate-500">Learn next: {gap.missing.slice(0, 3).map((m) => `${m.skill} (${m.jobs} jobs)`).join(', ')}</p>
          )}
        </div>
      )}
      {path && (
        <p className="flex items-start gap-1.5 text-slate-600">
          <Route className="w-3.5 h-3.5 shrink-0 text-teal-600" />
          <span>
            Referral path: You
            {path.map((p) => (
              <React.Fragment key={p.email}> → <Link to={`/in/${p.email}`} className="font-bold text-teal-700">{p.firstName}</Link></React.Fragment>
            ))}
          </span>
        </p>
      )}
      {reply && (
        <p className="flex items-center gap-1.5 text-slate-500">
          <Clock className="w-3.5 h-3.5" /> Usually replies in {reply.days} day{reply.days > 1 ? 's' : ''} ({reply.sample} application{reply.sample > 1 ? 's' : ''})
        </p>
      )}
    </div>
  );
};
