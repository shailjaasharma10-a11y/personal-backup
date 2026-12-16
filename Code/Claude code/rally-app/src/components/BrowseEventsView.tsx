import { motion } from "motion/react";
import {
  ArrowLeft,
  Search,
  MapPin,
  Clock,
  Users,
  Globe,
  Lock,
} from "lucide-react";
import { useState } from "react";

export function BrowseEventsView({ onBack }: { onBack: () => void }) {
  const [filter, setFilter] = useState("All");

  const events = [
    {
      title: "After-work Badminton",
      emoji: "🏸",
      type: "Sports",
      time: "Today, 6:00 PM",
      loc: "Downtown Arena",
      spots: "2/4",
      visibility: "public",
      price: "Free",
    },
    {
      title: "Canvas & Coffee",
      emoji: "🎨",
      type: "Creative",
      time: "Tomorrow, 10 AM",
      loc: "HQ Rooftop Cafe",
      spots: "8/12",
      visibility: "public",
      price: "₹200",
    },
    {
      title: "Sunrise 5K Run",
      emoji: "🏃",
      type: "Sports",
      time: "Sat, 6:00 AM",
      loc: "Cubbon Park",
      spots: "14/20",
      visibility: "public",
      price: "Free",
    },
    {
      title: "Design Team Chess",
      emoji: "♟️",
      type: "Social",
      time: "Fri, 4:00 PM",
      loc: "Floor 3 Lounge",
      spots: "3/6",
      visibility: "private",
      price: "Free",
    },
  ];

  const filters = ["All", "Sports", "Creative", "Social"];
  const shown =
    filter === "All" ? events : events.filter((e) => e.type === filter);

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      <div className="bg-white px-6 pt-12 pb-4 border-b border-brand-border sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-brand-surface flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black text-brand-ink tracking-tight">
            Browse Events
          </h1>
        </div>
        <div className="bg-brand-surface rounded-xl px-4 py-3 flex items-center gap-2">
          <Search className="w-5 h-5 text-brand-muted" />
          <input
            type="text"
            placeholder="Search events..."
            className="bg-transparent border-none outline-none text-[14px] font-medium w-full"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar mt-3">
          {filters.map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`shrink-0 px-4 py-2 rounded-full font-bold text-[13px] transition-colors ${
                filter === f
                  ? "bg-brand-ink text-white"
                  : "bg-brand-surface text-brand-muted border border-brand-border"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {shown.map((evt, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            key={i}
            className="bg-white rounded-[24px] p-4 border border-brand-border shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-brand-surface rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-brand-border">
                {evt.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1">
                  <span className="text-[10px] font-bold tracking-widest text-brand-primary uppercase">
                    {evt.type}
                  </span>
                  <span className="flex items-center gap-1 text-[10px] font-bold text-brand-muted">
                    {evt.visibility === "public" ? (
                      <Globe className="w-3 h-3" />
                    ) : (
                      <Lock className="w-3 h-3" />
                    )}
                    {evt.visibility === "public" ? "Public" : "Private"}
                  </span>
                </div>
                <h3 className="font-bold text-[16px] text-brand-ink mb-1.5 truncate">
                  {evt.title}
                </h3>
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[12px] text-brand-muted font-medium">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> {evt.time}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5" /> {evt.loc}
                  </span>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-brand-border/60">
              <div className="flex items-center gap-3 text-[12px] font-bold text-brand-ink">
                <span className="flex items-center gap-1.5 text-brand-muted">
                  <Users className="w-3.5 h-3.5" /> {evt.spots}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-md text-[11px] ${
                    evt.price === "Free"
                      ? "bg-brand-primary-light text-brand-primary"
                      : "bg-brand-surface text-brand-ink"
                  }`}
                >
                  {evt.price}
                </span>
              </div>
              <button className="bg-brand-primary text-white font-bold text-[13px] px-5 py-2 rounded-full active:scale-95 transition-transform">
                Join
              </button>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
