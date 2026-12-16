import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useSocial } from '@/shared/social/socialStore';

/** You in the centre, 1st-degree on the inner ring, 2nd-degree on the outer ring. */
export const NetworkGraph: React.FC = () => {
  const { me, paths, graph, find } = useSocial();
  const navigate = useNavigate();
  if (!me) return null;

  const at = (d: number) => [...paths].filter(([, p]) => p.length - 1 === d).map(([email]) => email);
  const first = at(1).slice(0, 10);
  const second = at(2).filter((e) => first.includes(paths.get(e)![1])).sort((a, b) => first.indexOf(paths.get(a)![1]) - first.indexOf(paths.get(b)![1])).slice(0, 16);
  const pos = new Map<string, [number, number]>([[me.email, [200, 200]]]);
  const ring = (list: string[], r: number) => list.forEach((e, i) => {
    const a = (i / list.length) * 2 * Math.PI - Math.PI / 2;
    pos.set(e, [200 + r * Math.cos(a), 200 + r * Math.sin(a)]);
  });
  ring(first, 90);
  ring(second, 170);
  const nodes = [...pos.keys()];

  return (
    <svg viewBox="0 0 400 400" className="w-full max-w-xl mx-auto" role="img" aria-label={`Your network: ${first.length} direct and ${second.length} second-degree people`}>
      {nodes.flatMap((a, i) => nodes.slice(i + 1).filter((b) => graph.get(a)?.has(b)).map((b) => (
        <line key={a + b} x1={pos.get(a)![0]} y1={pos.get(a)![1]} x2={pos.get(b)![0]} y2={pos.get(b)![1]}
          className={a === me.email || b === me.email ? 'stroke-teal-400' : 'stroke-slate-200'} />
      )))}
      {nodes.map((email) => {
        const [x, y] = pos.get(email)!;
        const d = paths.get(email)!.length - 1;
        const p = find(email);
        return (
          <g key={email} className="cursor-pointer" tabIndex={0} onClick={() => navigate(`/in/${email}`)} onKeyDown={(e) => e.key === 'Enter' && navigate(`/in/${email}`)}>
            <title>{p?.firstName} {p?.lastName}</title>
            <circle cx={x} cy={y} r={d === 0 ? 24 : d === 1 ? 17 : 12} className={d === 0 ? 'fill-teal-700' : d === 1 ? 'fill-teal-500' : 'fill-violet-300'} />
            <text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[10px] font-bold">{d === 0 ? 'You' : p?.firstName.slice(0, d === 1 ? 5 : 1)}</text>
          </g>
        );
      })}
    </svg>
  );
};
