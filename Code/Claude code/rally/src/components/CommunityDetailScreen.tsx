import { useState } from 'react';
import { ArrowLeft, Share2, Users, CalendarDays, MapPin, Check, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import type { Navigate } from '../types';
import { COMMUNITIES, EVENTS } from '../data';
import FloatingNav from './FloatingNav';

const MEMBER_AVATARS = [11, 12, 9, 16, 20, 33];

export default function CommunityDetailScreen({ community, navigate, back }: { community: any; navigate: Navigate; back: () => void }) {
  const c = community || COMMUNITIES[0];
  const [joined, setJoined] = useState(false);

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-[140px] scrollbar-hide">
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
            <div className="flex items-center gap-3">
              <div className="w-16 h-16 rounded-2xl glass-tile flex items-center justify-center text-3xl shadow-lg">{c.emoji}</div>
              <div>
                <h1 className="text-[26px] font-display font-black text-white tracking-tight leading-tight drop-shadow">{c.name}</h1>
                <p className="text-[12px] font-semibold text-white/80">Community • {c.company || 'Acme Corp'}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="px-5 -mt-6 relative z-10">
          <div className="glass-soft rounded-[22px] p-4 grid grid-cols-3 gap-3 shadow-[0_8px_24px_rgba(74,87,56,0.12)]">
            {[
              { label: 'Members', value: c.memberCount, icon: Users },
              { label: 'Events/Mo', value: c.eventsPerMonth || 6, icon: CalendarDays },
              { label: 'Active', value: 'Daily', icon: MapPin },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <s.icon size={18} className="mx-auto text-[var(--color-brand-green)] mb-1.5" />
                <div className="text-[18px] font-black text-gray-900 leading-none">{s.value}</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* About */}
        <div className="px-5 pt-7">
          <h2 className="text-[16px] font-bold font-display text-gray-900 mb-2">About</h2>
          <p className="text-[14px] leading-relaxed text-gray-600 font-medium">{c.description}</p>
        </div>

        {/* Members */}
        <div className="px-5 pt-7">
          <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">Members</h2>
          <div className="flex items-center">
            <div className="flex -space-x-3">
              {MEMBER_AVATARS.map((n) => (
                <img key={n} src={`https://i.pravatar.cc/100?img=${n}`} className="w-10 h-10 rounded-full border-2 border-white object-cover" />
              ))}
            </div>
            <div className="ml-3 glass-green px-3 py-1.5 rounded-full text-[12px] font-bold text-[var(--color-brand-green-dark)]">
              +{c.memberCount - MEMBER_AVATARS.length} more
            </div>
          </div>
        </div>

        {/* Upcoming events */}
        <div className="px-5 pt-7">
          <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">Upcoming Events</h2>
          <div className="space-y-3">
            {EVENTS.slice(0, 2).map((e) => {
              const [mon, day] = e.date.split(' ');
              return (
                <button key={e.id} onClick={() => navigate('event', e)} className="w-full glass-soft rounded-[18px] p-2.5 flex gap-3 items-center text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
                  <div className="w-[54px] h-[54px] rounded-[14px] bg-[var(--color-brand-green)] flex flex-col items-center justify-center text-white shrink-0">
                    <span className="text-[9px] font-black uppercase tracking-widest">{mon}</span>
                    <span className="text-[18px] font-display font-black leading-none">{day}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-gray-900 text-[14px] truncate">{e.title}</h4>
                    <p className="text-[11px] font-medium text-gray-500 flex items-center mt-0.5">
                      <MapPin size={11} className="mr-1 text-[var(--color-brand-green)]" /> {e.location} • {e.time}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Sticky action bar */}
      <div className="absolute bottom-[92px] left-0 right-0 px-5 z-40">
        <div className="flex gap-3">
          <motion.button
            onClick={() => setJoined((j) => !j)}
            whileTap={{ scale: 0.97 }}
            className={`flex-1 h-[54px] rounded-full font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(91,107,69,0.35)] transition-colors ${joined ? 'bg-white text-[var(--color-brand-green-dark)] border-2 border-[var(--color-brand-green)]' : 'bg-[var(--color-brand-green)] text-white'}`}
          >
            {joined ? (<><Check size={18} /> Joined</>) : (<><Users size={18} /> Join Community</>)}
          </motion.button>
          <button onClick={() => navigate('messages')} className="w-[54px] h-[54px] rounded-full glass-soft text-[var(--color-brand-green-dark)] flex items-center justify-center shadow-sm active:scale-95">
            <MessageSquare size={20} />
          </button>
        </div>
      </div>

      <FloatingNav active="explore" navigate={navigate} />
    </div>
  );
}
