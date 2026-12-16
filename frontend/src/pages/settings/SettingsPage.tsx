import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSocial, type Settings } from '@/shared/social/socialStore';
import { useAuth } from '@/shared/hooks/useAuth';

const card = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5';

export const SettingsPage: React.FC = () => {
  const { me, mySettings, saveSettings, messages, graph } = useSocial();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  if (!me || !user) return null;

  const toggle = (label: string, hint: string, on: boolean, patch: Partial<Settings>) => (
    <label className="flex items-center justify-between gap-4 py-3 border-b last:border-0 border-slate-100 cursor-pointer">
      <span className="text-sm font-semibold">{label}<span className="block text-xs font-normal text-slate-500">{hint}</span></span>
      <input type="checkbox" role="switch" checked={on} onChange={() => saveSettings(patch)} className="w-5 h-5 accent-indigo-600" />
    </label>
  );

  const download = () => {
    const mine = { profile: me, settings: mySettings, connections: [...(graph.get(me.email) ?? [])], messages: messages.filter((m) => m.from === me.email || m.to === me.email) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(mine, null, 2)], { type: 'application/json' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'worksphere-my-data.json' });
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="max-w-2xl mx-auto px-3 py-5 space-y-4">
      <h1 className="text-2xl font-extrabold">Settings</h1>
      <section className={card}>
        <h2 className="font-bold mb-1">Account</h2>
        <p className="text-sm text-slate-500">{me.firstName} {me.lastName} • {user.email}</p>
        <Link to={`/in/${me.email}`} className="inline-block mt-3 text-sm font-bold text-teal-700">Edit profile, photo and frame →</Link>
      </section>
      <section className={card}>
        <h2 className="font-bold">Appearance</h2>
        {toggle('Dark mode', 'Easier on the eyes at night', mySettings.theme === 'dark', { theme: mySettings.theme === 'dark' ? 'light' : 'dark' })}
      </section>
      <section className={card}>
        <h2 className="font-bold">Privacy</h2>
        {toggle('Show my email on profile', 'Others can see your email address', mySettings.showEmail, { showEmail: !mySettings.showEmail })}
        {toggle('Accept connection requests', 'Turn off to stop new invitations', mySettings.allowRequests, { allowRequests: !mySettings.allowRequests })}
      </section>
      <section className={card}>
        <h2 className="font-bold">Notifications</h2>
        {toggle('Job and application updates', 'Show alerts under the bell icon', mySettings.jobAlerts, { jobAlerts: !mySettings.jobAlerts })}
      </section>
      <section className={`${card} flex flex-wrap gap-3`}>
        <button type="button" onClick={download} className="text-sm font-bold border border-slate-300 rounded-lg px-4 py-2">Download my data</button>
        <button type="button" onClick={() => { logout(); navigate('/'); }} className="text-sm font-bold border border-rose-300 text-rose-600 rounded-lg px-4 py-2">Sign out</button>
      </section>
    </div>
  );
};
