import { motion } from "motion/react";
import { ArrowLeft, Globe, Lock } from "lucide-react";
import { useState } from "react";

export function HostView({ onBack }: { onBack: () => void }) {
  const [type, setType] = useState<"event" | "challenge">("event");
  const [visibility, setVisibility] = useState<"public" | "private">("public");
  const [game, setGame] = useState("");
  const [where, setWhere] = useState("");
  const [people, setPeople] = useState("");

  return (
    <div className="bg-brand-surface relative z-50 h-full flex flex-col overflow-hidden">
      <div className="px-6 pt-10 pb-1 shrink-0">
        <button
          onClick={onBack}
          className="w-9 h-9 rounded-full bg-white flex items-center justify-center text-brand-ink active:scale-95 transition-transform border border-brand-border mb-3"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <span className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
          Host
        </span>
        <h1 className="text-[26px] font-black text-brand-ink tracking-tight leading-tight mt-0.5">
          Start something
        </h1>
        <p className="text-brand-muted text-[13px] font-medium mt-0.5">
          A group is created for you automatically.
        </p>
      </div>

      <div className="flex-1 min-h-0 px-6 py-4 flex flex-col justify-center gap-4">
        {/* Type toggle */}
        <div className="bg-brand-border/40 rounded-[16px] p-1 flex">
          {(["event", "challenge"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setType(t)}
              className={`flex-1 py-2.5 rounded-[12px] font-bold text-[14px] capitalize transition-all ${
                type === t
                  ? "bg-white text-brand-ink shadow-sm"
                  : "text-brand-muted"
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* What's the game */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            {type === "event" ? "What's the game?" : "Challenge name"}
          </label>
          <input
            value={game}
            onChange={(e) => setGame(e.target.value)}
            placeholder={type === "event" ? "Badminton" : "30-Day Plank"}
            className="w-full mt-1.5 bg-white border border-brand-border rounded-[14px] px-4 py-3 text-[15px] font-medium text-brand-ink placeholder:text-brand-muted outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* Where */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            Where
          </label>
          <input
            value={where}
            onChange={(e) => setWhere(e.target.value)}
            placeholder="Court 2"
            className="w-full mt-1.5 bg-white border border-brand-border rounded-[14px] px-4 py-3 text-[15px] font-medium text-brand-ink placeholder:text-brand-muted outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* People needed */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            People needed
          </label>
          <input
            value={people}
            onChange={(e) => setPeople(e.target.value.replace(/\D/g, ""))}
            inputMode="numeric"
            placeholder="4"
            className="w-full mt-1.5 bg-white border border-brand-border rounded-[14px] px-4 py-3 text-[15px] font-medium text-brand-ink placeholder:text-brand-muted outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* Visibility toggle */}
        <div className="bg-brand-border/40 rounded-[16px] p-1 flex">
          <button
            onClick={() => setVisibility("public")}
            className={`flex-1 py-2.5 rounded-[12px] font-bold text-[14px] flex items-center justify-center gap-2 transition-all ${
              visibility === "public"
                ? "bg-white text-brand-ink shadow-sm"
                : "text-brand-muted"
            }`}
          >
            <Globe className="w-4 h-4" /> Public
          </button>
          <button
            onClick={() => setVisibility("private")}
            className={`flex-1 py-2.5 rounded-[12px] font-bold text-[14px] flex items-center justify-center gap-2 transition-all ${
              visibility === "private"
                ? "bg-white text-brand-ink shadow-sm"
                : "text-brand-muted"
            }`}
          >
            <Lock className="w-4 h-4" /> Private
          </button>
        </div>
      </div>

      <div className="px-6 pb-6 pt-1 shrink-0">
        <motion.button
          whileTap={{ scale: 0.98 }}
          onClick={onBack}
          className="w-full py-3.5 bg-brand-primary text-white font-bold text-[16px] rounded-[18px] shadow-lg shadow-brand-primary/30 transition-transform"
        >
          {type === "event" ? "Host event" : "Launch challenge"}
        </motion.button>
      </div>
    </div>
  );
}
