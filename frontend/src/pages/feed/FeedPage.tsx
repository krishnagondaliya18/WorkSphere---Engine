import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Image as ImageIcon, MessageCircle, ThumbsUp } from 'lucide-react';
import { useSocial } from '@/shared/social/socialStore';
import { suggest } from '@/shared/social/graph';
import { Avatar } from '@/shared/components/ui/Avatar';
import { ConnectButton } from '@/pages/network/ConnectButton';
import { readImage } from '@/shared/utils/image';
import { useAuth } from '@/shared/hooks/useAuth';
import { useWorkspace } from '@/shared/store/workspaceStore';
import { homePathFor } from '@/shared/utils/homePath';
import { useFeed, type FeedPost } from './useFeed';

const card = 'bg-white rounded-2xl border border-slate-200/80 shadow-sm';

const PostCard: React.FC<{
  post: FeedPost;
  userId?: string;
  userName: string;
  onLike: () => void;
  onComment: (text: string) => void;
}> = ({ post, userId, userName, onLike, onComment }) => {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const { find } = useSocial();
  const { state } = useWorkspace();
  const author = (post.authorEmail && find(post.authorEmail)) || { firstName: post.author, frame: 'NONE' as const };
  const job = state.jobs.find((j) => j.id === post.jobId && j.isOpen);
  const liked = !!userId && post.likedBy.includes(userId);

  return (
    <article className={`${card} p-5`}>
      <div className="flex gap-3">
        <Avatar person={author} />
        <div className="min-w-0">
          <p className="text-sm font-bold text-slate-900">{post.author}</p>
          <p className="text-xs text-slate-500">
            {post.headline} &bull; {new Date(post.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
      <p className="mt-3 text-sm text-slate-700 whitespace-pre-wrap break-words">{post.text}</p>
      {post.image && <img src={post.image} alt="Attached to post" className="mt-3 w-full max-h-96 object-cover rounded-xl" />}
      {job && (
        <div className="mt-3 border border-teal-200 bg-teal-50/60 rounded-xl p-3 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-bold truncate">{job.title}</p>
            <p className="text-xs text-slate-500 truncate">{job.organizationName} • {job.location}</p>
          </div>
          <Link to={`/careers?q=${encodeURIComponent(job.title)}`} className="shrink-0 text-xs font-bold bg-teal-600 text-white rounded-full px-4 py-1.5">Apply</Link>
        </div>
      )}
      <div className="mt-4 pt-3 border-t border-slate-100 flex gap-2 text-xs font-semibold">
        <button type="button" onClick={onLike} disabled={!userId} aria-pressed={liked}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg hover:bg-slate-100 disabled:opacity-50 ${liked ? 'text-teal-600' : 'text-slate-600'}`}>
          <ThumbsUp className="w-4 h-4" /> Like {post.likedBy.length || ''}
        </button>
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-slate-600 hover:bg-slate-100">
          <MessageCircle className="w-4 h-4" /> Comment {post.comments.length || ''}
        </button>
      </div>
      {open && (
        <div className="mt-3 space-y-2">
          {post.comments.map((c) => (
            <p key={c.id} className="text-xs bg-slate-50 rounded-xl px-3 py-2 break-words">
              <span className="font-bold text-slate-800">{c.author}</span> {c.text}
            </p>
          ))}
          {userId && (
            <form className="flex gap-2" onSubmit={(e) => {
              e.preventDefault();
              if (text.trim()) { onComment(text.trim()); setText(''); }
            }}>
              <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Write a comment"
                placeholder={`Comment as ${userName}`}
                className="flex-1 min-w-0 text-xs border border-slate-300 rounded-lg px-3 py-2" />
              <button className="text-xs font-bold text-white bg-teal-600 rounded-lg px-3">Send</button>
            </form>
          )}
        </div>
      )}
    </article>
  );
};

export const FeedPage: React.FC = () => {
  const { user, activeOrganization } = useAuth();
  const { state } = useWorkspace();
  const { me, people: everyone, graph } = useSocial();
  const [image, setImage] = useState('');
  const [jobId, setJobId] = useState('');
  const [imageError, setImageError] = useState('');
  const { posts, addPost, toggleLike, addComment } = useFeed();
  const [draft, setDraft] = useState('');

  const name = user ? `${user.firstName} ${user.lastName}`.trim() : 'Guest';
  const headline = me?.headline || (user ? 'WorkSphere member' : 'Not signed in');
  const jobs = state.jobs.filter((j) => j.isOpen).slice(0, 4);
  const people = me ? suggest(graph, me, everyone).slice(0, 4) : [];
  const myJobs = state.jobs.filter((j) => j.isOpen && j.organizationId === activeOrganization?.organizationId && ['ROLE_HR_MANAGER', 'ROLE_COMPANY_OWNER'].includes(activeOrganization.role));

  return (
    <div className="max-w-6xl mx-auto px-4 py-6 grid grid-cols-1 gap-6 lg:grid-cols-[240px_minmax(0,1fr)_280px] items-start">
      <aside className={`${card} overflow-hidden hidden lg:block lg:sticky lg:top-20`}>
        <div className="h-14 bg-gradient-to-r from-teal-600 to-violet-600" />
        <div className="px-4 pb-4 -mt-5">
          <Avatar person={me} />
          <p className="mt-2 font-bold text-slate-900">{name}</p>
          <p className="text-xs text-slate-500">{headline}</p>
          <Link to={homePathFor(user, activeOrganization)}
            className="mt-3 block text-center text-xs font-bold text-teal-700 bg-teal-50 rounded-lg py-2 hover:bg-teal-100">
            {user ? 'My jobs dashboard' : 'Sign in'}
          </Link>
        </div>
      </aside>

      <section className="space-y-4" aria-label="Feed">
        {user ? (
          <form className={`${card} p-4`} onSubmit={(e) => {
            e.preventDefault();
            if (!draft.trim()) return;
            addPost({ authorId: user.id, author: name, authorEmail: me?.email, headline, text: draft.trim(), image: image || undefined, jobId: jobId || undefined });
            setDraft('');
            setImage('');
            setJobId('');
          }}>
            <div className="flex gap-3">
              <Avatar person={me} />
              <textarea value={draft} onChange={(e) => setDraft(e.target.value)} rows={3} aria-label="Write a post"
                placeholder="Share an update, project or job opening..."
                className="flex-1 min-w-0 text-sm border border-slate-200 rounded-xl p-3 resize-none" />
            </div>
            {image && (
              <div className="mt-3">
                <img src={image} alt="Selected upload" className="max-h-40 rounded-xl" />
                <button type="button" onClick={() => setImage('')} className="text-xs text-rose-600 font-semibold">Remove photo</button>
              </div>
            )}
            {imageError && <p role="alert" className="mt-2 text-xs text-rose-600">{imageError}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <label className="cursor-pointer flex items-center gap-1.5 text-xs font-semibold text-slate-600">
                <ImageIcon className="w-4 h-4 text-teal-600" /> Photo
                <input type="file" accept="image/*" className="sr-only" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  e.target.value = '';
                  if (!file) return;
                  try { setImage(await readImage(file, 800)); setImageError(''); } catch { setImageError('That image could not be read.'); }
                }} />
              </label>
              {myJobs.length > 0 && (
                <select value={jobId} onChange={(e) => setJobId(e.target.value)} aria-label="Attach a job" className="min-w-0 flex-1 max-w-56 text-xs border border-slate-200 rounded-lg px-2 py-1.5 bg-white">
                  <option value="">Attach a job post</option>
                  {myJobs.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
                </select>
              )}
              <button disabled={!draft.trim()}
                className="text-sm font-bold text-white bg-teal-600 hover:bg-teal-700 rounded-lg px-5 py-2 disabled:opacity-50">
                Post
              </button>
            </div>
          </form>
        ) : (
          <div className={`${card} p-4 text-sm text-slate-600`}>
            <Link to="/login" className="font-bold text-teal-700">Sign in</Link> to post, like and comment.
          </div>
        )}
        {posts.map((p) => (
          <PostCard key={p.id} post={p} userId={user?.id} userName={name}
            onLike={() => user && toggleLike(p.id, user.id)}
            onComment={(t) => addComment(p.id, name, t)} />
        ))}
      </section>

      <aside className="space-y-4">
        <div className={`${card} p-4`}>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2"><Briefcase className="w-4 h-4 text-teal-600" /> Jobs for you</h2>
          <ul className="mt-2 divide-y divide-slate-100">
            {jobs.map((j) => (
              <li key={j.id} className="py-2">
                <Link to={`/careers?q=${encodeURIComponent(j.title)}`} className="block text-xs font-bold text-slate-800 hover:text-teal-700">{j.title}</Link>
                <span className="text-[11px] text-slate-500">{j.organizationName} &bull; {j.location}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className={`${card} p-4`}>
          <h2 className="text-sm font-bold text-slate-900">People you may know</h2>
          <ul className="mt-2 space-y-3">
            {people.map(({ person: p, mutual }) => (
              <li key={p.email} className="flex items-center gap-2">
                <Avatar person={p} size="sm" />
                <Link to={`/in/${p.email}`} className="min-w-0 flex-1">
                  <span className="block text-xs font-bold truncate">{p.firstName} {p.lastName}</span>
                  <span className="block text-[11px] text-slate-500 truncate">{mutual ? `${mutual} mutual connections` : p.headline}</span>
                </Link>
                <ConnectButton email={p.email} />
              </li>
            ))}
            {!me && <li className="text-xs text-slate-500">Sign in to see suggestions.</li>}
          </ul>
        </div>
      </aside>
    </div>
  );
};
