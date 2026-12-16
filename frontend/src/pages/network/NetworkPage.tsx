import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSocial, type Person } from '@/shared/social/socialStore';
import { suggest, mutuals } from '@/shared/social/graph';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ConnectButton } from './ConnectButton';
import { NetworkGraph } from './NetworkGraph';

const card = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm p-4';

export const NetworkPage: React.FC = () => {
  const { me, people, graph, requests, accept, ignore, disconnect } = useSocial();
  const [params] = useSearchParams();
  const q = (params.get('q') || '').toLowerCase();
  const [tab, setTab] = useState<'discover' | 'connections' | 'graph'>('discover');

  const person = (p: Person, note: string, extra?: React.ReactNode) => (
    <div key={p.email} className={`${card} flex flex-col items-center text-center gap-2`}>
      <Link to={`/in/${p.email}`} className="flex flex-col items-center gap-2 min-w-0 w-full">
        <Avatar person={p} />
        <span className="text-sm font-bold truncate w-full">{p.firstName} {p.lastName}</span>
        <span className="text-xs text-slate-500 line-clamp-2 min-h-8">{p.headline}</span>
      </Link>
      <span className="text-[11px] text-slate-400">{note}</span>
      {extra ?? <ConnectButton email={p.email} />}
    </div>
  );

  const ranked = me ? suggest(graph, me, people) : people.map((p) => ({ person: p, mutual: 0, shared: 0 }));
  const matches = q ? people.filter((p) => p.email !== me?.email && [p.firstName + ' ' + p.lastName, p.headline, p.company, p.location, ...p.skills].join(' ').toLowerCase().includes(q)) : null;
  const connections = people.filter((p) => me && graph.get(me.email)?.has(p.email));
  const invites = requests.filter(([, to]) => to === me?.email).map(([from]) => people.find((p) => p.email === from)).filter(Boolean) as Person[];
  const grid = 'grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3';

  return (
    <div className="max-w-6xl mx-auto px-3 py-5 space-y-5">
      {matches ? (
        <>
          <h1 className="text-lg font-bold">{matches.length} results for “{q}” <Link to="/network" className="text-sm text-teal-700 ml-2">Clear</Link></h1>
          <div className={grid}>{matches.map((p) => person(p, p.location))}</div>
        </>
      ) : (
        <>
          {invites.length > 0 && (
            <section className={card}>
              <h2 className="font-bold mb-3">Invitations ({invites.length})</h2>
              {invites.map((p) => (
                <div key={p.email} className="flex items-center gap-3 py-2">
                  <Avatar person={p} size="sm" />
                  <Link to={`/in/${p.email}`} className="flex-1 min-w-0 text-sm font-bold truncate">{p.firstName} {p.lastName}<span className="block text-xs font-normal text-slate-500 truncate">{p.headline}</span></Link>
                  <button type="button" onClick={() => ignore(p.email)} className="text-xs font-semibold text-slate-500">Ignore</button>
                  <button type="button" onClick={() => accept(p.email)} className="text-xs font-bold bg-teal-600 text-white rounded-full px-4 py-1.5">Accept</button>
                </div>
              ))}
            </section>
          )}
          <div className="flex gap-2 overflow-x-auto">
            {([['discover', 'People you may know'], ['connections', `Connections (${connections.length})`], ['graph', 'Network graph']] as const).map(([id, label]) => (
              <button key={id} type="button" onClick={() => setTab(id)} className={`whitespace-nowrap text-sm font-semibold px-4 py-2 rounded-full border ${tab === id ? 'bg-teal-600 text-white border-teal-600' : 'bg-white border-slate-200'}`}>{label}</button>
            ))}
          </div>
          {tab === 'discover' && <div className={grid}>{ranked.slice(0, 24).map((r) => person(r.person, r.mutual ? `${r.mutual} mutual connections` : r.shared ? `${r.shared} shared skills` : r.person.location))}</div>}
          {tab === 'connections' && (connections.length ? (
            <div className={grid}>{connections.map((p) => person(p, `${mutuals(graph, me!.email, p.email).length} mutual`, (
              <div className="flex gap-2 items-center"><ConnectButton email={p.email} /><button type="button" onClick={() => disconnect(p.email)} className="text-xs text-slate-400 hover:text-rose-600">Remove</button></div>
            )))}</div>
          ) : <p className={`${card} text-sm text-slate-500`}>No connections yet. Send your first request.</p>)}
          {tab === 'graph' && (me ? <section className={card}><p className="text-xs text-slate-500 text-center">Dark: you • Blue: 1st degree • Violet: 2nd degree. Click a circle to open the profile.</p><NetworkGraph /></section> : <p className={`${card} text-sm`}><Link to="/login" className="text-teal-700 font-bold">Sign in</Link> to see your network graph.</p>)}
        </>
      )}
    </div>
  );
};
