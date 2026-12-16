import { Search, Edit, Users } from 'lucide-react';
import type { Navigate } from '../types';
import { CONVERSATIONS } from '../data';
import FloatingNav from './FloatingNav';

export default function MessagesScreen({ navigate }: { navigate: Navigate; back: () => void }) {
  const totalUnread = CONVERSATIONS.reduce((a, c) => a + c.unread, 0);

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] overflow-hidden">
      {/* Header */}
      <div className="px-5 pt-12 pb-4 glass-soft border-b border-black/5 sticky top-0 z-40">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h1 className="text-[26px] font-display font-black text-gray-900 tracking-tight">Messages</h1>
            {totalUnread > 0 && <p className="text-[12px] font-semibold text-[var(--color-brand-green)]">{totalUnread} unread</p>}
          </div>
          <button className="w-10 h-10 rounded-full bg-[var(--color-brand-green)] text-white flex items-center justify-center active:scale-95">
            <Edit size={18} />
          </button>
        </div>
        <div className="flex items-center gap-2 glass-green rounded-full px-4 h-[44px]">
          <Search size={18} className="text-[var(--color-brand-green)]" />
          <input placeholder="Search messages" className="flex-1 bg-transparent outline-none text-[14px] font-medium text-gray-800 placeholder:text-gray-400" />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto pb-[130px] scrollbar-hide pt-3">
        <div className="px-4">
          {CONVERSATIONS.map((c) => (
            <button key={c.id} onClick={() => navigate('messages')} className="w-full flex items-center gap-3 p-3 rounded-[18px] hover:bg-white/60 active:scale-[0.99] transition-all text-left">
              <div className="relative shrink-0">
                <div className="w-[52px] h-[52px] rounded-full overflow-hidden border-2 border-white">
                  <img src={c.avatar} className="w-full h-full object-cover" />
                </div>
                {c.group && (
                  <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[var(--color-brand-green)] text-white flex items-center justify-center border-2 border-[var(--color-brand-cream)]">
                    <Users size={10} />
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <h3 className={`text-[15px] truncate ${c.unread > 0 ? 'font-black text-gray-900' : 'font-bold text-gray-800'}`}>{c.name}</h3>
                  <span className="text-[11px] font-medium text-gray-400 shrink-0 ml-2">{c.time}</span>
                </div>
                <div className="flex items-center justify-between mt-0.5">
                  <p className={`text-[13px] truncate ${c.unread > 0 ? 'font-semibold text-gray-700' : 'font-medium text-gray-500'}`}>{c.preview}</p>
                  {c.unread > 0 && (
                    <span className="ml-2 shrink-0 min-w-5 h-5 px-1.5 rounded-full bg-[var(--color-brand-green)] text-white text-[11px] font-black flex items-center justify-center">{c.unread}</span>
                  )}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <FloatingNav active="messages" navigate={navigate} />
    </div>
  );
}
