import { useState } from 'react';
import { ArrowLeft, Share2, MapPin, Clock, CalendarDays, Signal, Users, Check } from 'lucide-react';
import { motion } from 'motion/react';
import type { Navigate } from '../types';
import { EVENTS } from '../data';
import FloatingNav from './FloatingNav';

const GOING_AVATARS = [11, 12, 9, 16, 20];

export default function EventDetailScreen({ event, navigate, back }: { event: any; navigate: Navigate; back: () => void }) {
  const e = event || EVENTS[0];
  const full = e.spotsFilled >= e.spotsTotal;
  const [joined, setJoined] = useState(false);
  const spotsLeft = e.spotsTotal - e.spotsFilled - (joined ? 1 : 0);

  const meta = [
    { icon: CalendarDays, label: 'Date', value: e.date },
    { icon: Clock, label: 'Time', value: e.time },
    { icon: MapPin, label: 'Venue', value: e.location },
    { icon: Signal, label: 'Level', value: e.difficulty },
  ];

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-[150px] scrollbar-hide">
        {/* Hero */}
        <div className="relative h-[260px]">
          <img src={e.image} className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-brand-green-dark)] via-[var(--color-brand-green-dark)]/30 to-black/30" />

          <div className="absolute top-12 left-5 right-5 flex justify-between">
            <button onClick={back} className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
              <ArrowLeft size={20} />
            </button>
            <button className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
              <Share2 size={18} />
            </button>
          </div>

          <div className="absolute bottom-5 left-6 right-6">
            <span className="inline-block text-[10px] font-black text-[var(--color-brand-green-dark)] bg-[var(--color-brand-lime)] px-2.5 py-1 rounded-full uppercase tracking-widest mb-2">{e.sport}</span>
            <h1 className="text-[26px] font-display font-black text-white tracking-tight leading-tight drop-shadow">{e.title}</h1>
          </div>
        </div>

        {/* Meta grid */}
        <div className="px-5 -mt-6 relative z-10">
          <div className="glass-soft rounded-[22px] p-4 grid grid-cols-2 gap-4 shadow-[0_8px_24px_rgba(74,87,56,0.12)]">
            {meta.map((m) => (
              <div key={m.label} className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green)] shrink-0">
                  <m.icon size={16} />
                </span>
                <div className="min-w-0">
                  <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">{m.label}</div>
                  <div className="text-[13px] font-bold text-gray-900 truncate">{m.value}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Organizer */}
        <div className="px-5 pt-7">
          <button onClick={() => navigate('profile', { name: e.organizer, sport: e.sport, dept: 'Engineering', company: 'Acme Corp', wins: 24, avatar: 'https://i.pravatar.cc/150?img=11' })} className="w-full glass-soft rounded-[18px] p-3 flex items-center gap-3 text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
            <img src="https://i.pravatar.cc/150?img=11" className="w-11 h-11 rounded-full object-cover border-2 border-white" />
            <div className="flex-1">
              <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wide">Hosted by</div>
              <div className="text-[14px] font-bold text-gray-900">{e.organizer}</div>
            </div>
            <span className="text-[12px] font-bold text-[var(--color-brand-green)]">View</span>
          </button>
        </div>

        {/* About */}
        <div className="px-5 pt-7">
          <h2 className="text-[16px] font-bold font-display text-gray-900 mb-2">About this event</h2>
          <p className="text-[14px] leading-relaxed text-gray-600 font-medium">{e.about}</p>
        </div>

        {/* Attendees */}
        <div className="px-5 pt-7">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[16px] font-bold font-display text-gray-900">Who's going</h2>
            <span className="text-[12px] font-bold text-gray-500">{e.spotsFilled}/{e.spotsTotal}</span>
          </div>
          <div className="flex items-center">
            <div className="flex -space-x-3">
              {GOING_AVATARS.map((n) => (
                <img key={n} src={`https://i.pravatar.cc/100?img=${n}`} className="w-10 h-10 rounded-full border-2 border-white object-cover" />
              ))}
            </div>
            <div className="ml-3 glass-green px-3 py-1.5 rounded-full text-[12px] font-bold text-[var(--color-brand-green-dark)]">
              +{Math.max(0, e.spotsFilled - GOING_AVATARS.length)} more
            </div>
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="absolute bottom-[92px] left-0 right-0 px-5 z-40">
        <motion.button
          onClick={() => !full && setJoined((j) => !j)}
          whileTap={{ scale: full ? 1 : 0.98 }}
          disabled={full && !joined}
          className={`w-full h-[54px] rounded-full font-bold text-[15px] flex items-center justify-center gap-2 shadow-[0_8px_24px_rgba(91,107,69,0.35)] transition-colors
            ${full && !joined ? 'bg-gray-200 text-gray-400 shadow-none' : joined ? 'bg-white text-[var(--color-brand-green-dark)] border-2 border-[var(--color-brand-green)]' : 'bg-[var(--color-brand-green)] text-white'}`}
        >
          {joined ? (<><Check size={18} /> You're going</>) : full ? 'Event Full' : (<><Users size={18} /> Join Event · {spotsLeft} spots left</>)}
        </motion.button>
      </div>

      <FloatingNav active="explore" navigate={navigate} />
    </div>
  );
}
