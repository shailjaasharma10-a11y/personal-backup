import { ArrowLeft, Settings, MapPin, Trophy, Flame, Calendar, Users, ChevronRight } from 'lucide-react';
import type { Navigate } from '../types';
import { currentUser, EVENTS, COMMUNITIES } from '../data';
import FloatingNav from './FloatingNav';

export default function ProfileScreen({ navigate, back, person }: { navigate: Navigate; back: () => void; person?: any }) {
  const isSelf = !person;
  const p = person || currentUser;
  const name = p.fullName || p.name;
  const stats = [
    { label: 'Wins', value: p.wins ?? 24, icon: Trophy },
    { label: 'Events', value: 18, icon: Calendar },
    { label: 'Streak', value: p.streak ?? currentUser.streak, icon: Flame },
  ];

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      {/* Green header */}
      <div className="relative pt-12 pb-16 px-5" style={{ background: 'linear-gradient(140deg, #6B7C50 0%, #5B6B45 50%, #4A5738 100%)' }}>
        <div className="absolute -top-8 -right-8 w-44 h-44 bg-[var(--color-brand-lime)]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative flex justify-between items-center">
          <button onClick={back} className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
            <ArrowLeft size={20} />
          </button>
          <button className="w-10 h-10 rounded-full glass-tile text-white flex items-center justify-center active:scale-95">
            <Settings size={18} />
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-[130px] scrollbar-hide">
        {/* Avatar + identity */}
        <div className="px-5 -mt-12 relative z-10">
          <div className="flex flex-col items-center text-center">
            <img src={p.avatar} className="w-24 h-24 rounded-full object-cover border-4 border-[var(--color-brand-cream)] shadow-lg" />
            <h1 className="text-[24px] font-display font-black text-gray-900 tracking-tight mt-3">{name}</h1>
            <p className="text-[13px] font-semibold text-gray-500 mt-0.5">
              {p.title ? `${p.title} · ` : ''}{p.dept || 'Design'} · {p.company || 'Acme Corp'}
            </p>
            {p.sport && (
              <span className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-white bg-[var(--color-brand-green)] px-3 py-1 rounded-full uppercase tracking-wide">
                <Trophy size={12} /> {p.sport} Champion
              </span>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="px-5 pt-6">
          <div className="glass-soft rounded-[22px] p-4 grid grid-cols-3 gap-3 shadow-[0_8px_24px_rgba(74,87,56,0.1)]">
            {stats.map((s) => (
              <div key={s.label} className="text-center">
                <s.icon size={18} className="mx-auto text-[var(--color-brand-green)] mb-1.5" />
                <div className="text-[20px] font-black text-gray-900 leading-none">{s.value}</div>
                <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wide mt-1">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {isSelf && (
          <>
            {/* My communities */}
            <div className="px-5 pt-7">
              <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">My Communities</h2>
              <div className="space-y-2.5">
                {COMMUNITIES.slice(0, 3).map((c) => (
                  <button key={c.id} onClick={() => navigate('community', c)} className="w-full glass-soft rounded-[16px] p-3 flex items-center gap-3 text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.05)]">
                    <div className="w-11 h-11 rounded-full overflow-hidden relative border-2 border-white shrink-0">
                      <img src={c.image} className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/15 flex items-center justify-center text-lg">{c.emoji}</div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[14px] font-bold text-gray-900 truncate">{c.name}</div>
                      <div className="text-[11px] font-medium text-gray-500 flex items-center gap-1"><Users size={11} /> {c.memberCount} members</div>
                    </div>
                    <ChevronRight size={18} className="text-gray-300" />
                  </button>
                ))}
              </div>
            </div>

            {/* My events */}
            <div className="px-5 pt-7">
              <h2 className="text-[16px] font-bold font-display text-gray-900 mb-3">My Events</h2>
              <div className="space-y-2.5">
                {EVENTS.slice(0, 2).map((e) => {
                  const [mon, day] = e.date.split(' ');
                  return (
                    <button key={e.id} onClick={() => navigate('event', e)} className="w-full glass-soft rounded-[16px] p-2.5 flex items-center gap-3 text-left active:scale-[0.99] transition-transform shadow-[0_4px_16px_rgba(74,87,56,0.05)]">
                      <div className="w-[50px] h-[50px] rounded-[12px] bg-[var(--color-brand-green)] flex flex-col items-center justify-center text-white shrink-0">
                        <span className="text-[9px] font-black uppercase tracking-widest">{mon}</span>
                        <span className="text-[17px] font-display font-black leading-none">{day}</span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[14px] font-bold text-gray-900 truncate">{e.title}</div>
                        <div className="text-[11px] font-medium text-gray-500 flex items-center gap-1"><MapPin size={11} className="text-[var(--color-brand-green)]" /> {e.location}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </>
        )}
      </div>

      <FloatingNav active={isSelf ? 'profile' : 'home'} navigate={navigate} />
    </div>
  );
}
