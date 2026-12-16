import type { JobApplicationRecord, JobPostingRecord } from '@/shared/types/workspace';

const norm = (s: string) => s.trim().toLowerCase();

/** Which of the job's skills I have, and which to learn first (most requested across open jobs). */
export function skillGap(mine: string[], job: JobPostingRecord, allJobs: JobPostingRecord[]) {
  const have = new Set(mine.map(norm));
  const matched = job.skills.filter((s) => have.has(norm(s)));
  const demand = (skill: string) => allJobs.filter((j) => j.isOpen && j.skills.some((s) => norm(s) === norm(skill))).length;
  const missing = job.skills
    .filter((s) => !have.has(norm(s)))
    .map((skill) => ({ skill, jobs: demand(skill) }))
    .sort((a, b) => b.jobs - a.jobs);
  const percent = job.skills.length ? Math.round((matched.length / job.skills.length) * 100) : 0;
  return { percent, matched, missing };
}

/** Shortest BFS path from me to someone at the hiring company. */
export function referralPath<T extends { email: string; company: string }>(
  paths: Map<string, string[]>,
  people: T[],
  company: string
): T[] | null {
  const byEmail = new Map(people.map((p) => [p.email, p]));
  const best = people
    .filter((p) => norm(p.company) === norm(company) && (paths.get(p.email)?.length ?? 0) > 1)
    .sort((a, b) => paths.get(a.email)!.length - paths.get(b.email)!.length)[0];
  return best ? paths.get(best.email)!.slice(1).map((e) => byEmail.get(e)!).filter(Boolean) : null;
}

/** Median days a company took to first respond. Null until there is real data. */
export function replyTime(apps: JobApplicationRecord[], organizationId: string) {
  const days = apps
    .filter((a) => a.organizationId === organizationId)
    .flatMap((a) => {
      const first = a.history?.find((h) => h.status !== 'APPLIED' || h.note);
      return first ? [(Date.parse(first.at) - Date.parse(a.appliedAt)) / 86_400_000] : [];
    })
    .sort((a, b) => a - b);
  if (!days.length) return null;
  const mid = Math.floor(days.length / 2);
  const median = days.length % 2 ? days[mid] : (days[mid - 1] + days[mid]) / 2;
  return { days: Math.max(1, Math.ceil(median)), sample: days.length };
}
