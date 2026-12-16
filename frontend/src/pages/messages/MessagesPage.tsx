import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useSocial } from '@/shared/social/socialStore';
import { Avatar } from '@/shared/components/ui/Avatar';

export const MessagesPage: React.FC = () => {
  const { me, people, graph, messages, send } = useSocial();
  const [params, setParams] = useSearchParams();
  const [text, setText] = useState('');
  if (!me) return null;
  const contacts = people.filter((p) => graph.get(me.email)?.has(p.email));
  const active = contacts.find((p) => p.email === params.get('to'));
  const thread = messages.filter((m) => active && ((m.from === me.email && m.to === active.email) || (m.to === me.email && m.from === active.email)));

  return (
    <div className="max-w-4xl mx-auto px-3 py-5">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm grid md:grid-cols-[260px_1fr] h-[70vh] overflow-hidden">
        <ul className={`overflow-y-auto border-r border-slate-100 ${active ? 'hidden md:block' : ''}`}>
          {contacts.length === 0 && <li className="p-4 text-sm text-slate-500">Connect with people to start chatting. <Link to="/network" className="text-teal-700 font-bold">Find people</Link></li>}
          {contacts.map((p) => (
            <li key={p.email}>
              <button type="button" onClick={() => setParams({ to: p.email })} className={`w-full flex items-center gap-3 p-3 text-left ${active?.email === p.email ? 'bg-teal-50' : 'hover:bg-slate-50'}`}>
                <Avatar person={p} size="sm" />
                <span className="min-w-0 text-sm font-bold truncate">{p.firstName} {p.lastName}<span className="block text-xs font-normal text-slate-500 truncate">{p.headline}</span></span>
              </button>
            </li>
          ))}
        </ul>
        {active ? (
          <div className="flex flex-col min-h-0">
            <div className="p-3 border-b border-slate-100 flex items-center gap-3">
              <button type="button" onClick={() => setParams({})} className="md:hidden text-sm font-bold text-teal-700">Back</button>
              <Link to={`/in/${active.email}`} className="font-bold text-sm">{active.firstName} {active.lastName}</Link>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {thread.map((m) => <p key={m.id} className={`max-w-[75%] w-fit text-sm rounded-2xl px-3 py-2 break-words ${m.from === me.email ? 'ml-auto bg-teal-600 text-white' : 'bg-slate-100'}`}>{m.text}</p>)}
            </div>
            <form className="p-3 border-t border-slate-100 flex gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) { send(active.email, text.trim()); setText(''); } }}>
              <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Message" placeholder="Write a message" className="flex-1 min-w-0 text-sm border border-slate-300 rounded-full px-4 py-2" />
              <button className="bg-teal-600 text-white text-sm font-bold rounded-full px-5">Send</button>
            </form>
          </div>
        ) : <p className="hidden md:flex items-center justify-center text-sm text-slate-400">Select a conversation</p>}
      </div>
    </div>
  );
};
