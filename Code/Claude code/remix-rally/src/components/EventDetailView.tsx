import { motion } from "motion/react";
import {
  ArrowLeft,
  Share2,
  Clock,
  MapPin,
  Users,
  Shield,
  UserPlus,
  Info,
  CalendarCheck,
  Building2,
} from "lucide-react";

export type EventDetail = {
  title: string;
  category: string;
  img: string;
  time: string;
  location: string;
  host: string;
  hostSeed: string;
  spots: string;
  level: string;
  about: string;
  going: number;
  corp?: string;
  cta?: string;
  icon?: string;
};

const DEFAULT_EVENT: EventDetail = {
  title: "After-work Badminton",
  category: "Sports & Recreation",
  img: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800",
  time: "Today, 6:00 PM",
  location: "Downtown Arena",
  host: "Sarah J.",
  hostSeed: "Sarah",
  spots: "2 of 4 left",
  level: "Intermediate",
  about:
    "Casual doubles after work — all intermediate players welcome. Rackets provided, just bring your shoes. Company covers the court fee.",
  going: 3,
  corp: "Engineering Dept",
  cta: "RSVP",
};

const cardGlass =
  "bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl border border-brand-border dark:border-white/10";

export function EventDetailView({
  onBack,
  event = DEFAULT_EVENT,
}: {
  onBack: () => void;
  event?: EventDetail;
}) {
  return (
    <div className="h-full bg-brand-surface relative flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-28 relative">
        {/* Immersive Header Image */}
        <div className="relative h-[380px] w-full">
          <img
            src={event.img}
            alt={event.title}
            className="absolute inset-0 w-full h-full object-cover"
          />
          {/* Gradients for text readability and fade out */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-brand-surface" />

          {/* Header Actions */}
          <div className="absolute top-6 left-0 right-0 p-6 flex justify-between items-center z-10">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/20 active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/20 active:scale-95 transition-transform">
              <Share2 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Main Content Area - overlaps the image */}
        <div className="px-5 -mt-24 relative z-20 space-y-4">
          {/* Title Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${cardGlass} rounded-[28px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.10)]`}
          >
            <div className="flex items-center gap-2 mb-4">
              <span className="inline-block bg-brand-surface dark:bg-white/10 text-brand-ink px-3 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest">
                {event.category}
              </span>
              {event.corp && (
                <span className="inline-flex items-center gap-1 bg-amber-400/90 text-brand-onyx px-2.5 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest">
                  <Building2 className="w-3 h-3" />
                  {event.corp}
                </span>
              )}
            </div>
            <h1 className="text-[28px] font-black text-brand-ink leading-tight mb-4">
              {event.title}
            </h1>

            <div className="flex items-center gap-4 border-t border-brand-border pt-4 mt-2">
              <img
                src={`https://api.dicebear.com/7.x/notionists/svg?seed=${event.hostSeed}&backgroundColor=f3f0ff`}
                alt={event.host}
                className="w-12 h-12 rounded-full border border-brand-border"
              />
              <div className="flex-1">
                <p className="text-[10px] font-bold text-brand-muted uppercase tracking-widest mb-0.5">
                  Hosted By
                </p>
                <h3 className="text-[15px] font-bold text-brand-ink">
                  {event.host}
                </h3>
              </div>
              <button className="bg-brand-onyx dark:bg-brand-primary text-white px-4 py-2 rounded-full font-bold text-[12px] active:scale-95 transition-transform flex items-center gap-1.5">
                <UserPlus className="w-3.5 h-3.5" /> Follow
              </button>
            </div>
          </motion.div>

          {/* Info Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-2 gap-3"
          >
            <div className={`${cardGlass} p-5 rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.05)] flex flex-col gap-2`}>
              <div className="w-9 h-9 rounded-full bg-brand-primary-light flex items-center justify-center text-brand-primary">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-muted uppercase tracking-widest mb-0.5">
                  When
                </p>
                <p className="text-[14px] font-bold text-brand-ink">
                  {event.time}
                </p>
              </div>
            </div>

            <div className={`${cardGlass} p-5 rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.05)] flex flex-col gap-2`}>
              <div className="w-9 h-9 rounded-full bg-brand-primary-light flex items-center justify-center text-brand-primary">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-muted uppercase tracking-widest mb-0.5">
                  Where
                </p>
                <p className="text-[14px] font-bold text-brand-ink line-clamp-1">
                  {event.location}
                </p>
              </div>
            </div>

            <div className={`${cardGlass} p-5 rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.05)] flex flex-col gap-2`}>
              <div className="w-9 h-9 rounded-full bg-amber-400/15 flex items-center justify-center text-amber-500">
                <Users className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-muted uppercase tracking-widest mb-0.5">
                  Spots
                </p>
                <p className="text-[14px] font-bold text-brand-ink">
                  {event.spots}
                </p>
              </div>
            </div>

            <div className={`${cardGlass} p-5 rounded-[24px] shadow-[0_4px_20px_rgb(0,0,0,0.05)] flex flex-col gap-2`}>
              <div className="w-9 h-9 rounded-full bg-brand-primary-light flex items-center justify-center text-brand-primary">
                <Shield className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-brand-muted uppercase tracking-widest mb-0.5">
                  Level
                </p>
                <p className="text-[14px] font-bold text-brand-ink">
                  {event.level}
                </p>
              </div>
            </div>
          </motion.div>

          {/* About Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className={`${cardGlass} rounded-[28px] p-6 shadow-[0_4px_20px_rgb(0,0,0,0.05)]`}
          >
            <div className="flex items-center gap-2 mb-4">
              <Info className="w-5 h-5 text-brand-ink" />
              <h3 className="text-[18px] font-black text-brand-ink">About</h3>
            </div>
            <p className="text-[14px] text-brand-muted leading-relaxed font-medium">
              {event.about}
            </p>
          </motion.div>

          {/* Attendees Section */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className={`${cardGlass} rounded-[28px] p-6 shadow-[0_4px_20px_rgb(0,0,0,0.05)] flex items-center justify-between`}
          >
            <div>
              <h3 className="text-[16px] font-black text-brand-ink mb-3">
                Who's going
              </h3>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-3">
                  <img
                    src="https://api.dicebear.com/7.x/notionists/svg?seed=Sarah&backgroundColor=f3f0ff"
                    className="w-10 h-10 rounded-full border-2 border-brand-paper shadow-sm relative z-30"
                  />
                  <img
                    src="https://api.dicebear.com/7.x/notionists/svg?seed=Mike&backgroundColor=e8f3f1"
                    className="w-10 h-10 rounded-full border-2 border-brand-paper shadow-sm relative z-20"
                  />
                  <img
                    src="https://api.dicebear.com/7.x/notionists/svg?seed=John&backgroundColor=FFE8E8"
                    className="w-10 h-10 rounded-full border-2 border-brand-paper shadow-sm relative z-10"
                  />
                </div>
              </div>
            </div>
            <div className="text-right">
              <span className="text-[20px] font-black text-brand-ink block">
                {event.going}
              </span>
              <span className="text-[11px] font-bold text-brand-muted uppercase tracking-widest">
                Going
              </span>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Sticky Join Button */}
      <div className="absolute bottom-8 left-0 right-0 px-6 z-50 pointer-events-none">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-brand-primary text-white py-4 rounded-[20px] font-bold text-[16px] shadow-[0_8px_30px_rgba(93,113,80,0.4)] flex items-center justify-center gap-2 pointer-events-auto"
        >
          <CalendarCheck className="w-5 h-5" /> {event.cta ?? "RSVP"}
        </motion.button>
      </div>
    </div>
  );
}
