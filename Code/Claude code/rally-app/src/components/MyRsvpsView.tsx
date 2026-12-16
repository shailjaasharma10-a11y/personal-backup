import { motion } from "motion/react";
import { ArrowLeft, Clock, MapPin, Calendar, Check, X } from "lucide-react";
import { useState } from "react";

export function MyRsvpsView({ onBack }: { onBack: () => void }) {
  const [tab, setTab] = useState<"upcoming" | "past">("upcoming");

  const upcoming = [
    {
      title: "Badminton Doubles",
      emoji: "🏸",
      time: "Today, 6:00 PM",
      loc: "Downtown Arena",
      status: "Going",
    },
    {
      title: "Canvas & Coffee",
      emoji: "🎨",
      time: "Tomorrow, 10 AM",
      loc: "HQ Rooftop Cafe",
      status: "Waitlist",
    },
    {
      title: "Sunrise 5K Run",
      emoji: "🏃",
      time: "Sat, 6:00 AM",
      loc: "Cubbon Park",
      status: "Going",
    },
  ];

  const past = [
    {
      title: "Friday Football",
      emoji: "⚽",
      time: "Last Fri, 5 PM",
      loc: "Turf Arena",
      status: "Attended",
    },
    {
      title: "Yoga Flow",
      emoji: "🧘",
      time: "Mon, 7 AM",
      loc: "Wellness Studio",
      status: "Missed",
    },
  ];

  const list = tab === "upcoming" ? upcoming : past;

  const statusStyle = (s: string) => {
    switch (s) {
      case "Going":
      case "Attended":
        return "bg-brand-primary-light text-brand-primary";
      case "Waitlist":
        return "bg-[#FFF4E5] text-[#A67C52]";
      default:
        return "bg-[#FFE8E8] text-[#D84C4C]";
    }
  };

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      <div className="bg-white px-6 pt-12 pb-3 border-b border-brand-border sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-brand-surface flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black text-brand-ink tracking-tight">
            My RSVPs
          </h1>
        </div>
        <div className="bg-brand-surface rounded-[16px] p-1 flex">
          {(["upcoming", "past"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`flex-1 py-2.5 rounded-[12px] font-bold text-[14px] capitalize transition-all ${
                tab === t
                  ? "bg-white text-brand-ink shadow-sm"
                  : "text-brand-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {list.map((evt, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            key={i}
            className="bg-white rounded-[24px] p-4 border border-brand-border shadow-sm"
          >
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 bg-brand-surface rounded-2xl flex items-center justify-center text-3xl shrink-0 border border-brand-border">
                {evt.emoji}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <h3 className="font-bold text-[16px] text-brand-ink truncate">
                    {evt.title}
                  </h3>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${statusStyle(
                      evt.status,
                    )}`}
                  >
                    {evt.status}
                  </span>
                </div>
                <div className="flex flex-col gap-1 text-[12px] text-brand-muted font-medium">
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" /> {evt.time}
                  </span>
                  <span className="flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" /> {evt.loc}
                  </span>
                </div>
              </div>
            </div>
            {tab === "upcoming" && (
              <div className="flex gap-2 mt-4 pt-3 border-t border-brand-border/60">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-full bg-brand-surface text-brand-ink font-bold text-[13px] active:scale-95 transition-transform">
                  <Calendar className="w-4 h-4" /> Add to calendar
                </button>
                <button className="px-4 flex items-center justify-center gap-1.5 py-2 rounded-full bg-[#FFE8E8] text-[#D84C4C] font-bold text-[13px] active:scale-95 transition-transform">
                  <X className="w-4 h-4" /> Cancel
                </button>
              </div>
            )}
            {tab === "past" && evt.status === "Attended" && (
              <div className="flex items-center gap-1.5 mt-3 pt-3 border-t border-brand-border/60 text-[12px] font-bold text-brand-primary">
                <Check className="w-4 h-4" /> Attendance counted toward leaderboard
              </div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
}
