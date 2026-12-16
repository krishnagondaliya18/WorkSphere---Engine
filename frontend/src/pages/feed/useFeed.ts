import { useEffect, useState } from 'react';

export interface FeedComment { id: string; author: string; text: string }
export interface FeedPost {
  id: string;
  authorId: string;
  author: string;
  headline: string;
  authorEmail?: string;
  image?: string;
  jobId?: string;
  text: string;
  createdAt: string;
  likedBy: string[];
  comments: FeedComment[];
}

const KEY = 'worksphere_feed_v1';

const seed: FeedPost[] = [
  {
    id: 'seed-1', authorId: 'seed-hr', author: 'WorkSphere Talent Team', headline: 'Sample post',
    text: 'Welcome to the WorkSphere feed. Share your projects, hiring updates and achievements here.',
    createdAt: new Date().toISOString(), likedBy: [], comments: [],
  },
];

/** Feed posts, kept in this browser until a backend feed service exists. */
export function useFeed() {
  const [posts, setPosts] = useState<FeedPost[]>(() => {
    try {
      const raw = localStorage.getItem(KEY);
      return raw ? (JSON.parse(raw) as FeedPost[]) : seed;
    } catch {
      return seed;
    }
  });

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(posts)); } catch { /* storage full or unavailable */ }
  }, [posts]);

  const addPost = (p: Pick<FeedPost, 'authorId' | 'author' | 'headline' | 'text' | 'authorEmail' | 'image' | 'jobId'>) =>
    setPosts((all) => [
      { ...p, id: crypto.randomUUID(), createdAt: new Date().toISOString(), likedBy: [], comments: [] },
      ...all,
    ]);

  const toggleLike = (postId: string, userId: string) =>
    setPosts((all) => all.map((p) => p.id !== postId ? p : {
      ...p,
      likedBy: p.likedBy.includes(userId) ? p.likedBy.filter((i) => i !== userId) : [...p.likedBy, userId],
    }));

  const addComment = (postId: string, author: string, text: string) =>
    setPosts((all) => all.map((p) => p.id !== postId ? p : {
      ...p, comments: [...p.comments, { id: crypto.randomUUID(), author, text }],
    }));

  return { posts, addPost, toggleLike, addComment };
}
