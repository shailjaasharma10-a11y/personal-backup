import { motion } from "motion/react";
import {
  ArrowLeft,
  Users,
  MapPin,
  Share2,
  Clock,
  Calendar,
} from "lucide-react";
import { useState } from "react";

export function ClubDetailView({ onBack }: { onBack: () => void }) {
  const [joined, setJoined] = useState(false);

  const members = ["Priya", "Alex", "Andhika", "Mike", "Anna"];

  const upcoming = [
    {
      title: "Weekend Photowalk",
      emoji: "📷",
      time: "Sun, 6:00 AM",
      loc: "Cubbon Park",
    },
    {
      title: "Studio Lighting 101",
      emoji: "💡",
      time: "Wed, 5:00 PM",
      loc: "HQ Floor 2",
    },
  ];

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      {/* Hero */}
      <div className="relative shrink-0">
        <div className="h-48 w-full overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=800&auto=format&fit=crop"
            className="w-full h-full object-cover"
            alt="club"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30" />
        </div>
        <div className="absolute top-12 left-6 right-6 flex justify-between">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button className="w-10 h-10 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-brand-ink active:scale-95 transition-transform">
            <Share2 className="w-5 h-5" />
          </button>
        </div>
        <div className="absolute bottom-4 left-6 right-6">
          <span className="inline-block bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-brand-ink mb-2">
            Creative
          </span>
          <h1 className="text-[26px] font-black text-white leading-tight tracking-tight">
            Photography Club
          </h1>
          <div className="flex items-center gap-3 text-[12px] font-semibold text-white/90 mt-1">
            <span className="flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> 124 members
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> HQ Campus
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 py-5 space-y-6">
        {/* Members */}
        <div className="flex items-center gap-3">
          <div className="flex -space-x-3">
            {members.map((m, i) => (
              <img
                key={i}
                src={`https://api.dicebear.com/7.x/notionists/svg?seed=${m}&backgroundColor=F2F5EF`}
                className="w-10 h-10 rounded-full border-2 border-brand-surface bg-white"
              />
            ))}
          </div>
          <span className="text-[13px] font-semibold text-brand-muted">
            Priya, Alex & 122 others
          </span>
        </div>

        {/* About */}
        <div>
          <h4 className="font-bold text-brand-ink text-[15px] mb-2">About</h4>
          <p className="text-[14px] text-brand-muted font-medium leading-relaxed">
            A community for shutterbugs across the company. We run monthly
            photowalks, share critiques, and host skill sessions. All levels
            welcome.
          </p>
        </div>

        {/* Upcoming events */}
        <div>
          <h4 className="font-bold text-brand-ink text-[15px] mb-3">
            Upcoming events
          </h4>
          <div className="space-y-3">
            {upcoming.map((evt, i) => (
              <div
                key={i}
                className="bg-white rounded-[18px] p-3 border border-brand-border shadow-sm flex items-center gap-3"
              >
                <div className="w-12 h-12 bg-brand-surface rounded-xl flex items-center justify-center text-2xl shrink-0 border border-brand-border">
                  {evt.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="font-bold text-[14px] text-brand-ink truncate">
                    {evt.title}
                  </h5>
                  <div className="flex items-center gap-3 text-[12px] text-brand-muted font-medium mt-0.5">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {evt.time}
                    </span>
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" /> {evt.loc}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sticky CTA */}
      <div className="px-6 pb-6 pt-2 bg-gradient-to-t from-brand-surface via-brand-surface to-transparent shrink-0">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={() => setJoined((v) => !v)}
          className={`w-full py-4 font-bold text-[16px] rounded-[18px] flex items-center justify-center gap-2 transition-colors ${
            joined
              ? "bg-brand-primary-light text-brand-primary"
              : "bg-brand-primary text-white shadow-lg shadow-brand-primary/30"
          }`}
        >
          {joined ? (
            <>
              <Calendar className="w-5 h-5" /> Joined
            </>
          ) : (
            "Join club"
          )}
        </motion.button>
      </div>
    </div>
  );
}
