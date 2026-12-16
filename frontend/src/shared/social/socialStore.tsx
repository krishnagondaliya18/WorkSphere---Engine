import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import type { ProfileEducationItem, ProfileExperienceItem } from '@/shared/types/workspace';
import { bfs, buildGraph, type Edge, type Graph } from './graph';

export type Frame = 'NONE' | 'OPEN_TO_WORK' | 'HIRING';

export interface Person {
  email: string;
  firstName: string;
  lastName: string;
  headline: string;
  company: string;
  location: string;
  about: string;
  skills: string[];
  experience: ProfileExperienceItem[];
  education: ProfileEducationItem[];
  photo?: string;
  cover?: string;
  frame: Frame;
}

export interface Settings {
  theme: 'light' | 'dark';
  showEmail: boolean;
  allowRequests: boolean;
  jobAlerts: boolean;
}
const defaultSettings: Settings = { theme: 'light', showEmail: true, allowRequests: true, jobAlerts: true };

export interface DirectMessage { id: string; from: string; to: string; text: string; at: string }

interface Data {
  overrides: Record<string, Partial<Person>>;
  edges: Edge[];
  requests: Edge[]; // [from, to]
  messages: DirectMessage[];
  settings: Record<string, Settings>;
}

const KEY = 'worksphere_social_v1';

/** Demo network so the graph has something to show on first visit. */
function seed(emails: string[]): Data {
  const edges: Edge[] = [];
  const n = emails.length;
  for (let i = 0; i < n; i++) {
    edges.push([emails[i], emails[(i + 1) % n]]);
    if (i % 3 === 0) edges.push([emails[i], emails[(i + 5) % n]]);
  }
  const me = 'student@worksphere.app';
  const requests: Edge[] = emails.filter((e) => e !== me && !edges.some(([a, b]) => (a === me && b === e) || (b === me && a === e)))
    .slice(0, 2).map((e) => [e, me]);
  return { overrides: {}, edges, requests, messages: [], settings: {} };
}

interface Social extends Data {
  me: Person | null;
  people: Person[];
  find: (email: string) => Person | undefined;
  graph: Graph;
  paths: Map<string, string[]>;
  mySettings: Settings;
  connect: (email: string) => void;
  accept: (email: string) => void;
  ignore: (email: string) => void;
  disconnect: (email: string) => void;
  saveProfile: (patch: Partial<Person>) => boolean;
  saveSettings: (patch: Partial<Settings>) => void;
  send: (to: string, text: string) => void;
}

const Ctx = createContext<Social | null>(null);

export const SocialProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const { state } = useWorkspace();
  const [data, setData] = useState<Data>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return JSON.parse(raw) as Data;
    } catch { /* fall through to seed */ }
    return seed(state.publicProfiles.map((p) => p.email.toLowerCase()));
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(data)); } catch { /* storage full or unavailable */ }
  }, [data]);

  const myEmail = user?.email.toLowerCase() ?? '';

  const people = useMemo(() => {
    const map = new Map<string, Person>();
    state.publicProfiles.forEach((p) => {
      const email = p.email.toLowerCase();
      map.set(email, {
        email, firstName: p.firstName, lastName: p.lastName, headline: p.headline,
        company: p.currentCompanyOrCollege, location: p.location, about: p.about, skills: p.skills,
        experience: p.experience, education: p.education,
        frame: p.badge === 'OPEN_TO_WORK' || p.badge === 'HIRING' ? p.badge : 'NONE',
      });
    });
    if (user && !map.has(myEmail)) {
      map.set(myEmail, {
        email: myEmail, firstName: user.firstName, lastName: user.lastName, headline: 'WorkSphere member',
        company: '', location: 'India', about: '', skills: [], experience: [], education: [], frame: 'NONE',
      });
    }
    Object.entries(data.overrides).forEach(([email, patch]) => {
      const base = map.get(email);
      if (base) map.set(email, { ...base, ...patch, email });
    });
    return [...map.values()];
  }, [state.publicProfiles, data.overrides, user, myEmail]);

  const graph = useMemo(() => buildGraph(data.edges), [data.edges]);
  const paths = useMemo(() => bfs(graph, myEmail, 3), [graph, myEmail]);
  const mySettings = { ...defaultSettings, ...data.settings[myEmail] };

  useEffect(() => {
    document.documentElement.classList.toggle('dark', mySettings.theme === 'dark');
  }, [mySettings.theme]);

  const same = ([a, b]: Edge, x: string, y: string) => (a === x && b === y) || (a === y && b === x);
  const drop = (list: Edge[], email: string) => list.filter((e) => !same(e, myEmail, email));
  const link = (d: Data, email: string): Data => ({ ...d, requests: drop(d.requests, email), edges: [...drop(d.edges, email), [myEmail, email]] });

  const value: Social = {
    ...data,
    me: user ? people.find((p) => p.email === myEmail) ?? null : null,
    people,
    find: (email) => people.find((p) => p.email === email.toLowerCase()),
    graph,
    paths,
    mySettings,
    connect: (email) => user && setData((d) => d.requests.some(([a, b]) => a === email && b === myEmail)
      ? link(d, email)
      : { ...d, requests: [...drop(d.requests, email), [myEmail, email]] }),
    accept: (email) => setData((d) => link(d, email)),
    ignore: (email) => setData((d) => ({ ...d, requests: drop(d.requests, email) })),
    disconnect: (email) => setData((d) => ({ ...d, edges: drop(d.edges, email) })),
    saveProfile: (patch) => {
      const next = { ...data, overrides: { ...data.overrides, [myEmail]: { ...data.overrides[myEmail], ...patch } } };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { return false; }
      setData(next);
      return true;
    },
    saveSettings: (patch) => setData((d) => ({ ...d, settings: { ...d.settings, [myEmail]: { ...defaultSettings, ...d.settings[myEmail], ...patch } } })),
    send: (to, text) => setData((d) => ({ ...d, messages: [...d.messages, { id: crypto.randomUUID(), from: myEmail, to, text, at: new Date().toISOString() }] })),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
};

export function useSocial(): Social {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useSocial must be used within SocialProvider');
  return ctx;
}
