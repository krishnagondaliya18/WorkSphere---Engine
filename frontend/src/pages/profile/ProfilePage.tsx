import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Camera, MapPin, Pencil } from 'lucide-react';
import { useSocial, type Frame, type Person } from '@/shared/social/socialStore';
import { mutuals } from '@/shared/social/graph';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ConnectButton } from '@/pages/network/ConnectButton';
import { readImage } from '@/shared/utils/image';

const card = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm p-5';
const input = 'w-full text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white';

/** One entry per line, fields separated by " | ". */
const toRows = (text: string) => text.split('\n').filter((l) => l.trim()).map((l) => l.split('|').map((s) => s.trim()));

const Editor: React.FC<{ me: Person; onClose: () => void }> = ({ me, onClose }) => {
  const { saveProfile } = useSocial();
  const [f, setF] = useState({
    firstName: me.firstName, lastName: me.lastName, headline: me.headline, company: me.company,
    location: me.location, about: me.about, skills: me.skills.join(', '),
    experience: me.experience.map((e) => [e.title, e.company, e.duration, e.description].join(' | ')).join('\n'),
    education: me.education.map((e) => [e.degree, e.institution, e.year].join(' | ')).join('\n'),
  });
  const field = (key: keyof typeof f, label: string, rows = 0, hint = '') => (
    <label className="block text-xs font-semibold text-slate-600">
      {label}
      {rows ? (
        <textarea rows={rows} className={input} value={f[key]} placeholder={hint} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
      ) : (
        <input className={input} value={f[key]} placeholder={hint} required={key === 'firstName'} onChange={(e) => setF({ ...f, [key]: e.target.value })} />
      )}
    </label>
  );
  return (
    <form className={`${card} space-y-3`} onSubmit={(e) => {
      e.preventDefault();
      saveProfile({
        ...f,
        skills: f.skills.split(',').map((s) => s.trim()).filter(Boolean),
        experience: toRows(f.experience).map(([title, company = '', duration = '', description = '']) => ({ title, company, duration, description })),
        education: toRows(f.education).map(([degree, institution = '', year = '']) => ({ degree, institution, year })),
      });
      onClose();
    }}>
      <h2 className="font-bold">Edit profile</h2>
      <div className="grid sm:grid-cols-2 gap-3">
        {field('firstName', 'First name')}{field('lastName', 'Last name')}
        {field('company', 'Company or college')}{field('location', 'Location')}
      </div>
      {field('headline', 'Headline')}
      {field('about', 'About', 4)}
      {field('skills', 'Skills (comma separated)')}
      {field('experience', 'Experience (one per line)', 3, 'Title | Company | Duration | What you did')}
      {field('education', 'Education (one per line)', 2, 'Degree | Institution | Year')}
      <div className="flex gap-2 justify-end">
        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold rounded-lg border border-slate-300">Cancel</button>
        <button className="px-5 py-2 text-sm font-bold rounded-lg bg-teal-600 text-white">Save</button>
      </div>
    </form>
  );
};

export const ProfilePage: React.FC = () => {
  const { email = '' } = useParams();
  const { me, find, graph, paths, saveProfile, mySettings, settings } = useSocial();
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState('');
  const person = find(email);
  if (!person) return <p className="p-10 text-center text-slate-500">Profile not found.</p>;

  const mine = me?.email === person.email;
  const degree = (paths.get(person.email)?.length ?? 0) - 1;
  const common = me && !mine ? mutuals(graph, me.email, person.email) : [];
  const showEmail = mine ? mySettings.showEmail : settings[person.email]?.showEmail !== false;

  const upload = (key: 'photo' | 'cover') => async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const ok = saveProfile({ [key]: await readImage(file, key === 'cover' ? 1100 : 400) });
      setError(ok ? '' : 'Browser storage is full. Try a smaller image.');
    } catch {
      setError('That file could not be read. Please choose a JPG or PNG image.');
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-3 py-5 space-y-4">
      <section className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <div className="relative h-32 sm:h-44 bg-gradient-to-r from-teal-700 via-teal-500 to-violet-500">
          {person.cover && <img src={person.cover} alt="" className="w-full h-full object-cover" />}
          {mine && (
            <label className="absolute top-3 right-3 cursor-pointer text-xs font-bold bg-white/90 text-slate-800 rounded-full px-3 py-1.5 flex items-center gap-1">
              <Camera className="w-3.5 h-3.5" /> Cover
              <input type="file" accept="image/*" className="sr-only" onChange={upload('cover')} />
            </label>
          )}
        </div>
        <div className="px-5 pb-5">
          <div className="-mt-16 flex items-end justify-between">
            <div className="relative">
              <Avatar person={person} size="lg" />
              {mine && (
                <label aria-label="Change photo" className="absolute right-0 bottom-3 cursor-pointer bg-white border border-slate-200 rounded-full p-2 shadow">
                  <Camera className="w-4 h-4 text-slate-700" />
                  <input type="file" accept="image/*" className="sr-only" onChange={upload('photo')} />
                </label>
              )}
            </div>
            {mine ? (
              <button type="button" onClick={() => setEditing(true)} className="text-sm font-bold border border-teal-600 text-teal-700 rounded-full px-4 py-1.5 flex items-center gap-1.5">
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
            ) : (
              <ConnectButton email={person.email} />
            )}
          </div>
          {error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}
          <h1 className="mt-3 text-2xl font-extrabold text-slate-900">
            {person.firstName} {person.lastName}
            {degree > 0 && <span className="ml-2 text-xs font-semibold text-slate-400">{['', '1st', '2nd', '3rd'][degree]}</span>}
          </h1>
          <p className="text-sm text-slate-700">{person.headline}</p>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{person.location}{showEmail && ` • ${person.email}`}</p>
          <p className="text-xs font-bold text-teal-700 mt-1">
            {graph.get(person.email)?.size ?? 0} connections
            {common.length > 0 && ` • ${common.length} mutual: ${common.slice(0, 2).map((e) => find(e)?.firstName).join(', ')}`}
          </p>
          {mine && (
            <div className="mt-3 flex flex-wrap gap-2 text-xs">
              <span className="font-semibold text-slate-500 py-1.5">Photo frame:</span>
              {(['NONE', 'OPEN_TO_WORK', 'HIRING'] as Frame[]).map((fr) => (
                <button key={fr} type="button" aria-pressed={person.frame === fr} onClick={() => saveProfile({ frame: fr })}
                  className={`px-3 py-1.5 rounded-full border font-semibold ${person.frame === fr ? 'bg-teal-600 text-white border-teal-600' : 'border-slate-300'}`}>
                  {{ NONE: 'None', OPEN_TO_WORK: 'Open to work', HIRING: 'Hiring' }[fr]}
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {editing && mine ? (
        <Editor me={person} onClose={() => setEditing(false)} />
      ) : (
        <>
          <section className={card}><h2 className="font-bold mb-2">About</h2><p className="text-sm text-slate-600 whitespace-pre-wrap">{person.about || 'Nothing added yet.'}</p></section>
          <section className={card}>
            <h2 className="font-bold mb-2">Experience</h2>
            {person.experience.length === 0 && <p className="text-sm text-slate-500">No experience added.</p>}
            {person.experience.map((x, i) => (
              <div key={i} className="py-2 border-b last:border-0 border-slate-100">
                <p className="text-sm font-bold">{x.title}</p>
                <p className="text-xs text-slate-500">{x.company} • {x.duration}</p>
                <p className="text-sm text-slate-600 mt-1">{x.description}</p>
              </div>
            ))}
          </section>
          <section className={card}>
            <h2 className="font-bold mb-2">Education</h2>
            {person.education.length === 0 && <p className="text-sm text-slate-500">No education added.</p>}
            {person.education.map((x, i) => (
              <p key={i} className="text-sm py-1"><b>{x.degree}</b> <span className="text-slate-500">• {x.institution} • {x.year}</span></p>
            ))}
          </section>
          <section className={card}>
            <h2 className="font-bold mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {person.skills.map((s) => <Link key={s} to={`/network?q=${encodeURIComponent(s)}`} className="text-xs font-semibold bg-slate-100 rounded-full px-3 py-1.5">{s}</Link>)}
              {person.skills.length === 0 && <p className="text-sm text-slate-500">No skills added.</p>}
            </div>
          </section>
        </>
      )}
    </div>
  );
};
