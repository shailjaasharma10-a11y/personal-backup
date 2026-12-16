import { useState } from 'react';
import { ArrowLeft, Share2, Flame, Users, Trophy, Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { Navigate } from '../types';
import { CHALLENGES } from '../data';
import FloatingNav from './FloatingNav';

const LEADERBOARD = [
  { rank: 1, name: 'Rahul Sharma', dept: 'Engineering', pts: 2840, avatar: 'https://i.pravatar.cc/100?img=11' },
  { rank: 2, name: 'Anjali T.', dept: 'Marketing', pts: 2610, avatar: 'https://i.pravatar.cc/100?img=16' },
  { rank: 3, name: 'Vikram R.', dept: 'Sales', pts: 2405, avatar: 'https://i.pravatar.cc/100?img=12' },
];

export default function ChallengeDetailScreen({ challenge, navigate, back }: { challenge: any; navigate: Navigate; back: () => void }) {
  const c = challenge || CHALLENGES[0];
  const [joined, setJoined] = useState(false);
  const daysDone = c.totalDays - c.daysRemaining;

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-[150px] scrollbar-hide">
        {/* Hero */}
        <div className="relative h-[240px]">
          <img src={c.image} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-brand-green-dark)] via-[var(--color-brand-green-dark)]/40 to-black/30" />

          <div className="absolute top-12 left-5 right-5 flex justify-between">
            <button onClick={back} className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
              <ArrowLeft size={20} />
            </button>
            <button className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
              <Share2 size={18} />
            </button>
          </div>

          <div className="absolute bottom-5 left-6 right-6">
            <span className="inline-flex items-center gap-1 text-[10px] font-black text-white glass-tile px-2.5 py-1 rounded-full uppercase tracking-widest mb-2">
              <Flame size={11} className="text-[var(--color-brand-lime)]" /> {c.sport} · {c.daysRemaining} days left
            </span>
            <h1 className="text-[26px] font-display font-black text-white tracking-tight leading-tight drop-shadow">{c.name}</h1>
          </div>
        </div>

        {/* Progress card */}
        <div className="px-5 -mt-6 relative z-10">
          <div className="glass-soft rounded-[22px] p-5 shadow-[0_8px_24px_rgba(74,87,56,0.12)]">
            <div className="flex justify-between items-end mb-2">
              <div>
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Your progress</div>
                <div className="text-[28px] font-black text-[var(--color-brand-green-dark)] leading-none mt-1">{c.progress}%</div>
              </div>
              <div className="text-right">
                <div className="text-[11px] font-bold text-gray-400 uppercase tracking-wide">Rank</div>
                <div className="text-[20px] font-black text-gray-900 leading-none mt-1">#{c.userRank}</div>
              </div>
            </div>
            <div className="w-full bg-[var(--color-brand-green)]/12 rounded-full h-2.5 mt-3">
              <div className="bg-[var(--color-brand-green)] h-2.5 rounded-full" style={{ width: `${c.progress}%` }} />
            </div>
            <div className="flex justify-between text-[11px] font-semibold text-gray-500 mt-2">
              <span>Day {daysDone} of {c.totalDays}</span>
              <span className="flex items-center gap-1"><Users size={12} /> {c.participantCount} joined</span>
            </div>
          </div>
        </div>

        {/* About */}
        <div className="px-5 pt-7">
          <h2 className="text-[16px] font-bold font-display text-gray-900 mb-2">The challenge</h2>
          <p className="text-[14px] leading-relaxed text-gray-600 font-medium">{c.description}</p>
        </div>

        {/* Leaderboard */}
        <div className="px-5 pt-7">
          <div className="flex items-center gap-2 mb-3">
            <Trophy size={17} className="text-[var(--color-brand-green)]" />
            <h2 className="text-[16px] font-bold font-display text-gray-900">Leaderboard</h2>
          </div>
          <div className="space-y-2.5">
            {LEADERBOARD.map((p) => (
              <div key={p.rank} className="glass-soft rounded-[16px] p-3 flex items-center gap-3 shadow-[0_4px_16px_rgba(74,87,56,0.05)]">
                <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[12px] font-black shrink-0 ${p.rank === 1 ? 'bg-[var(--color-brand-lime)] text-[var(--color-brand-green-dark)]' : 'glass-green text-[var(--color-brand-green-dark)]'}`}>{p.rank}</span>
                <img src={p.avatar} className="w-9 h-9 rounded-full object-cover border-2 border-white" />
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] font-bold text-gray-900 truncate">{p.name}</div>
                  <div className="text-[11px] font-medium text-gray-500 truncate">{p.dept}</div>
                </div>
                <div className="text-[13px] font-black text-[var(--color-brand-green-dark)]">{p.pts.toLocaleString()}</div>
              </div>
            ))}
            <div className="glass-green rounded-[16px] p-3 flex items-center gap-3">
              <span className="w-7 h-7 rounded-full bg-[var(--color-brand-green)] text-white flex items-center justify-center text-[12px] font-black shrink-0">{c.userRank}</span>
              <img src="https://i.pravatar.cc/150?img=5" className="w-9 h-9 rounded-full object-cover border-2 border-white" />
              <div className="flex-1 min-w-0">
                <div className="text-[13px] font-bold text-[var(--color-brand-green-dark)] truncate">You · Sarah</div>
                <div className="text-[11px] font-medium text-[var(--color-brand-green-dark)]/70 truncate">Design</div>
              </div>
              <div className="text-[13px] font-black text-[var(--color-brand-green-dark)]">1,980</div>
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="absolute bottom-[92px] left-0 right-0 px-5 z-40">
        <motion.button
          onClick={() => setJoined((j) => !j)}
          whileTap={{ scale: 0.98 }}
          className={`w-full h-[54px] rounded-full font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(91,107,69,0.35)] transition-colors ${joined ? 'bg-white text-[var(--color-brand-green-dark)] border-2 border-[var(--color-brand-green)]' : 'bg-[var(--color-brand-green)] text-white'}`}
        >
          {joined ? (<><Check size={18} /> Enrolled</>) : (<><Flame size={18} /> Join Challenge</>)}
        </motion.button>
      </div>

      <FloatingNav active="explore" navigate={navigate} />
    </div>
  );
}
