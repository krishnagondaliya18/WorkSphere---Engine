import React from 'react';
import { Link } from 'react-router-dom';
import { useSocial } from '@/shared/social/socialStore';

const solid = 'text-xs font-bold rounded-full px-4 py-1.5 bg-teal-600 text-white';
const outline = 'text-xs font-bold rounded-full px-4 py-1.5 border border-teal-600 text-teal-700';

export const ConnectButton: React.FC<{ email: string }> = ({ email }) => {
  const { me, graph, requests, settings, connect, accept } = useSocial();
  if (!me) return <Link to="/login" className={outline}>Sign in to connect</Link>;
  if (graph.get(me.email)?.has(email)) return <Link to={`/messages?to=${email}`} className={outline}>Message</Link>;
  if (requests.some(([a, b]) => a === email && b === me.email)) return <button type="button" onClick={() => accept(email)} className={solid}>Accept</button>;
  if (requests.some(([a, b]) => a === me.email && b === email)) return <span className="text-xs font-bold text-slate-400 px-2 py-1.5">Request sent</span>;
  if (settings[email]?.allowRequests === false) return <span className="text-xs text-slate-400 px-2 py-1.5">Not accepting requests</span>;
  return <button type="button" onClick={() => connect(email)} className={solid}>Connect</button>;
};
