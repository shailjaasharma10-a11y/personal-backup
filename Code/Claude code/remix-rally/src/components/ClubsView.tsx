import { motion } from "motion/react";
import {
  ArrowLeft,
  Search,
  Users,
  MapPin,
  ChevronRight,
  Filter,
} from "lucide-react";

export function ClubsView({ onBack }: { onBack: () => void }) {
  const clubs = [
    {
      name: "Photography Enthusiasts",
      members: 124,
      type: "Creative",
      img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Weekend Tennis",
      members: 89,
      type: "Sports",
      img: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Morning Runners",
      members: 210,
      type: "Sports",
      img: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Board Games HQ",
      members: 65,
      type: "Social",
      img: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffaed?q=80&w=400&auto=format&fit=crop",
    },
  ];

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      <div className="bg-brand-paper px-6 pt-12 pb-4 border-b border-brand-border sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-brand-surface flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black text-brand-ink tracking-tight">
            Discover Clubs
          </h1>
        </div>
        <div className="flex gap-2">
          <div className="flex-1 bg-brand-surface rounded-xl px-4 py-3 flex items-center gap-2">
            <Search className="w-5 h-5 text-brand-muted" />
            <input
              type="text"
              placeholder="Search clubs..."
              className="bg-transparent border-none outline-none text-[14px] font-medium w-full"
            />
          </div>
          <button className="w-12 bg-brand-surface rounded-xl flex items-center justify-center text-brand-ink">
            <Filter className="w-5 h-5" />
          </button>
        </div>
      </div>

      <div className="p-6 space-y-4">
        {clubs.map((club, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i}
            className="bg-brand-paper rounded-[24px] p-4 border border-brand-border shadow-sm flex items-center gap-4 active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="w-20 h-20 rounded-2xl overflow-hidden bg-brand-surface shrink-0">
              <img
                src={club.img}
                alt={club.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[10px] font-bold tracking-widest text-brand-primary uppercase mb-1">
                {club.type}
              </div>
              <h3 className="font-bold text-[16px] text-brand-ink mb-1 truncate">
                {club.name}
              </h3>
              <div className="flex items-center gap-1.5 text-[12px] text-brand-muted font-medium">
                <Users className="w-3.5 h-3.5" />
                {club.members} members
              </div>
            </div>
            <ChevronRight className="w-5 h-5 text-brand-muted shrink-0" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
