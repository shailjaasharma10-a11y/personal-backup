import { useState } from 'react';
import { Search, SlidersHorizontal, MapPin, Users, Flame } from 'lucide-react';
import type { Navigate } from '../types';
import { COMMUNITIES, SUGGESTED_COMMUNITIES, EVENTS, CHALLENGES } from '../data';
import FloatingNav from './FloatingNav';

const FILTERS = ['All', 'Communities', 'Events', 'Challenges'];
const ALL_COMMUNITIES = [...COMMUNITIES, ...SUGGESTED_COMMUNITIES];

export default function ExploreScreen({ navigate, back }: { navigate: Navigate; back: () => void }) {
  const [filter, setFilter] = useState('All');
  const [query, setQuery] = useState('');

  const q = query.trim().toLowerCase();
  const match = (s: string) => !q || s.toLowerCase().includes(q);

  const showCommunities = filter === 'All' || filter === 'Communities';
  const showEvents = filter === 'All' || filter === 'Events';
  const showChallenges = filter === 'All' || filter === 'Challenges';

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 glass-soft border-b border-black/5 sticky top-0 z-40">
        <h1 className="text-[26px] font-display font-black text-gray-900 tracking-tight mb-3">Explore</h1>
        <div className="flex gap-2">
          <div className="flex-1 flex items-center gap-2 glass-green rounded-full px-4 h-[46px]">
            <Search size={18} className="text-[var(--color-brand-green)]" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search communities, events…"
              className="flex-1 bg-transparent outline-none text-[14px] font-medium text-gray-800 placeholder:text-gray-400"
            />
          </div>
          <button className="w-[46px] h-[46px] rounded-full bg-[var(--color-brand-green)] text-white flex items-center justify-center active:scale-95 shrink-0">
            <SlidersHorizontal size={18} />
          </button>
        </div>
        <div className="flex gap-2 mt-3 overflow-x-auto scrollbar-hide">
          {FILTERS.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-4 py-1.5 rounded-full text-[12px] font-bold whitespace-nowrap transition-colors ${filter === f ? 'bg-[var(--color-brand-green)] text-white' : 'glass-green text-[var(--color-brand-green-dark)]'}`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-[130px] scrollbar-hide pt-5">
        {/* Communities grid */}
        {showCommunities && (
          <div className="px-5 mb-7">
            <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">Communities</h2>
            <div className="grid grid-cols-2 gap-3">
              {ALL_COMMUNITIES.filter((c) => match(c.name)).map((c) => (
                <button key={c.id} onClick={() => navigate('community', c)} className="relative h-[130px] rounded-[20px] overflow-hidden text-left active:scale-[0.98] transition-transform shadow-[0_6px_20px_rgba(74,87,56,0.12)]">
                  <img src={c.image} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-brand-green-dark)]/95 via-[var(--color-brand-green-dark)]/30 to-black/10" />
                  <div className="absolute top-3 left-3 w-9 h-9 rounded-full glass-tile flex items-center justify-center text-lg">{c.emoji}</div>
                  <div className="absolute bottom-3 left-3 right-3">
                    <h3 className="text-[14px] font-bold text-white leading-tight drop-shadow mb-0.5">{c.name}</h3>
                    <p className="text-[10px] font-semibold text-white/80 flex items-center gap-1"><Users size={10} /> {c.memberCount} members</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Events */}
        {showEvents && (
          <div className="px-5 mb-7">
            <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">Events</h2>
            <div className="space-y-3">
              {EVENTS.filter((e) => match(e.title) || match(e.location)).map((e) => {
                const [mon, day] = e.date.split(' ');
                return (
                  <button key={e.id} onClick={() => navigate('event', e)} className="w-full glass-soft rounded-[18px] p-2.5 flex gap-3 items-center text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
                    <div className="w-[54px] h-[54px] rounded-[14px] overflow-hidden relative shrink-0">
                      <img src={e.image} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-[var(--color-brand-green-dark)]/50 flex flex-col items-center justify-center text-white">
                        <span className="text-[8px] font-black uppercase tracking-widest">{mon}</span>
                        <span className="text-[16px] font-display font-black leading-none">{day}</span>
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-gray-900 text-[14px] truncate">{e.title}</h4>
                      <p className="text-[11px] font-medium text-gray-500 flex items-center mt-0.5"><MapPin size={11} className="mr-1 text-[var(--color-brand-green)]" /> {e.location} • {e.time}</p>
                    </div>
                    <span className="text-[10px] font-bold text-white bg-[var(--color-brand-green)] px-3 py-1 rounded-lg shrink-0">Join</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Challenges */}
        {showChallenges && (
          <div className="px-5 mb-7">
            <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">Challenges</h2>
            <div className="space-y-3">
              {CHALLENGES.filter((c) => match(c.name)).map((c) => (
                <button key={c.id} onClick={() => navigate('challenge', c)} className="w-full glass-soft rounded-[18px] p-3 flex gap-3 items-center text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
                  <div className="w-11 h-11 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green)] shrink-0"><Flame size={20} /></div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-[14px] truncate">{c.name}</h4>
                    <div className="w-full bg-[var(--color-brand-green)]/12 rounded-full h-1.5 mt-2">
                      <div className="bg-[var(--color-brand-green)] h-1.5 rounded-full" style={{ width: `${c.progress}%` }} />
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-[var(--color-brand-green-dark)] shrink-0">{c.daysRemaining}d</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      <FloatingNav active="explore" navigate={navigate} />
    </div>
  );
}
