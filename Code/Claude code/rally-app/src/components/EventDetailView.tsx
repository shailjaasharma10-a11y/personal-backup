import { motion } from "motion/react";
import {
  ArrowLeft,
  Clock,
  MapPin,
  Users,
  Shield,
  Share2,
  Calendar,
} from "lucide-react";
import { useState } from "react";

export function EventDetailView({ onBack }: { onBack: () => void }) {
  const [joined, setJoined] = useState(false);

  const attendees = ["Sarah", "Mike", "Anna", "Raj"];

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      {/* Hero */}
      <div className="relative shrink-0">
        <div className="h-56 w-full overflow-hidden">
          <img
            src="https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=800&auto=format&fit=crop"
            className="w-full h-full object-cover"
            alt="event"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-black/30" />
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
            Sports
          </span>
          <h1 className="text-[26px] font-black text-white leading-tight tracking-tight">
            After-work Badminton
          </h1>
        </div>
      </div>

      <div className="flex-1 px-6 py-5 space-y-5">
        {/* Quick facts */}
        <div className="grid grid-cols-2 gap-3">
          {[
            { icon: Clock, label: "When", value: "Today, 6:00 PM" },
            { icon: MapPin, label: "Where", value: "Downtown Arena" },
            { icon: Users, label: "Spots", value: "2 of 4 left" },
            { icon: Shield, label: "Level", value: "Intermediate" },
          ].map((f, i) => (
            <div
              key={i}
              className="bg-white rounded-[18px] p-3.5 border border-brand-border shadow-sm"
            >
              <div className="flex items-center gap-1.5 text-brand-muted mb-1">
                <f.icon className="w-3.5 h-3.5" />
                <span className="text-[10px] font-bold uppercase tracking-widest">
                  {f.label}
                </span>
              </div>
              <p className="font-bold text-[14px] text-brand-ink">{f.value}</p>
            </div>
          ))}
        </div>

        {/* Host */}
        <div className="bg-white rounded-[20px] p-4 border border-brand-border shadow-sm flex items-center gap-3">
          <img
            src="https://api.dicebear.com/7.x/notionists/svg?seed=Sarah&backgroundColor=F2F5EF"
            className="w-12 h-12 rounded-full bg-brand-surface shrink-0"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-widest text-brand-muted">
              Hosted by
            </p>
            <h3 className="font-bold text-[15px] text-brand-ink">Sarah J.</h3>
            <p className="text-[12px] text-brand-muted font-medium">
              Level 4 · Senior Host
            </p>
          </div>
          <button className="text-[12px] font-bold text-brand-primary bg-brand-primary-light px-3.5 py-2 rounded-full active:scale-95 transition-transform">
            Follow
          </button>
        </div>

        {/* About */}
        <div>
          <h4 className="font-bold text-brand-ink text-[15px] mb-2">
            About this event
          </h4>
          <p className="text-[14px] text-brand-muted font-medium leading-relaxed">
            Casual doubles after work — all intermediate players welcome.
            Rackets provided, just bring your shoes. Company covers the court
            fee.
          </p>
        </div>

        {/* Attendees */}
        <div>
          <h4 className="font-bold text-brand-ink text-[15px] mb-3">
            Who's going
          </h4>
          <div className="flex items-center gap-3">
            <div className="flex -space-x-3">
              {attendees.map((a, i) => (
                <img
                  key={i}
                  src={`https://api.dicebear.com/7.x/notionists/svg?seed=${a}&backgroundColor=F2F5EF`}
                  className="w-10 h-10 rounded-full border-2 border-brand-surface bg-white"
                />
              ))}
            </div>
            <span className="text-[13px] font-semibold text-brand-muted">
              Sarah + 1 going
            </span>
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
              <Calendar className="w-5 h-5" /> You're going!
            </>
          ) : (
            "Join event"
          )}
        </motion.button>
      </div>
    </div>
  );
}
