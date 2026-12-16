import { Home, Search, MessageSquare, User } from 'lucide-react';
import type { Navigate, Screen } from '../types';

const ITEMS: { id: Screen; icon: any; label: string; dot?: boolean }[] = [
  { id: 'home', icon: Home, label: 'Home' },
  { id: 'explore', icon: Search, label: 'Explore' },
  { id: 'messages', icon: MessageSquare, label: 'Chat', dot: true },
  { id: 'profile', icon: User, label: 'Profile' },
];

export default function FloatingNav({ active, navigate }: { active: Screen; navigate: Navigate }) {
  return (
    <div className="absolute bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none px-6">
      <div className="glass-dark rounded-[32px] p-2 flex items-center gap-1.5 shadow-[0_12px_40px_rgba(74,87,56,0.35)] pointer-events-auto">
        {ITEMS.map((item) => {
          const isActive = active === item.id;
          const Icon = item.icon;
          if (isActive) {
            return (
              <button
                key={item.id}
                onClick={() => navigate(item.id)}
                className="bg-white text-[var(--color-brand-green-dark)] px-5 py-3 rounded-full flex items-center gap-2 shadow-sm transition-transform active:scale-95"
              >
                <Icon size={18} strokeWidth={2.5} />
                <span className="text-[11px] font-black uppercase tracking-wider">{item.label}</span>
              </button>
            );
          }
          return (
            <button
              key={item.id}
              onClick={() => navigate(item.id)}
              className="relative w-[46px] h-[46px] rounded-full hover:bg-white/10 text-white/60 hover:text-white flex items-center justify-center transition-colors active:scale-95"
            >
              <Icon size={18} strokeWidth={2.5} />
              {item.dot && (
                <div className="absolute top-3 right-3 w-2 h-2 bg-[var(--color-brand-lime)] rounded-full border border-[var(--color-brand-green-dark)]" />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
