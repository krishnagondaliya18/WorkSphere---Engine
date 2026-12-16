import React from 'react';
import type { Person } from '@/shared/social/socialStore';

const sizes = { sm: 'w-9 h-9 text-sm', md: 'w-12 h-12 text-base', lg: 'w-32 h-32 text-4xl' };
const rings = {
  NONE: 'bg-white',
  OPEN_TO_WORK: 'bg-gradient-to-tr from-emerald-500 to-lime-400',
  HIRING: 'bg-gradient-to-tr from-violet-600 to-fuchsia-500',
};

/** Profile photo with the Open to work / Hiring frame. */
export const Avatar: React.FC<{ person?: Pick<Person, 'firstName' | 'photo' | 'frame'> | null; size?: keyof typeof sizes }> = ({ person, size = 'md' }) => {
  const frame = person?.frame ?? 'NONE';
  return (
    <span className={`relative inline-block shrink-0 self-start rounded-full ${size === 'lg' ? 'p-1.5' : 'p-0.5'} ${rings[frame]}`}>
      <span className={`${sizes[size]} rounded-full overflow-hidden flex items-center justify-center font-bold text-white bg-gradient-to-br from-teal-500 to-violet-500 border-2 border-white`}>
        {person?.photo ? <img src={person.photo} alt="" className="w-full h-full object-cover" /> : person?.firstName?.[0]?.toUpperCase() ?? '?'}
      </span>
      {size === 'lg' && frame !== 'NONE' && (
        <span className={`absolute -bottom-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-[10px] font-extrabold text-white px-2 py-0.5 rounded-full ${rings[frame]}`}>
          {frame === 'HIRING' ? '#HIRING' : '#OPENTOWORK'}
        </span>
      )}
    </span>
  );
};
