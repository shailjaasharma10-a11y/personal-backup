import { motion } from "motion/react";
import { ArrowLeft, Globe, Lock, Check } from "lucide-react";
import { useState } from "react";

export function CreateClubView({ onBack }: { onBack: () => void }) {
  const [name, setName] = useState("");
  const [desc, setDesc] = useState("");
  const [category, setCategory] = useState("Sports");
  const [visibility, setVisibility] = useState<"public" | "private">("public");

  const categories = [
    { name: "Sports", icon: "🎾" },
    { name: "Wellness", icon: "🧘" },
    { name: "Social", icon: "☕" },
    { name: "Creative", icon: "🎨" },
  ];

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
          New Club
        </span>
        <h1 className="text-[26px] font-black text-brand-ink tracking-tight leading-tight mt-0.5">
          Build your crew
        </h1>
        <p className="text-brand-muted text-[13px] font-medium mt-0.5">
          Bring people together around a shared interest.
        </p>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar px-6 py-4 space-y-5">
        {/* Name */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            Club name
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Weekend Smashers"
            className="w-full mt-1.5 bg-white border border-brand-border rounded-[14px] px-4 py-3 text-[15px] font-medium text-brand-ink placeholder:text-brand-muted outline-none focus:border-brand-primary transition-colors"
          />
        </div>

        {/* Category */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            Category
          </label>
          <div className="grid grid-cols-2 gap-2.5 mt-2">
            {categories.map((c) => (
              <button
                key={c.name}
                onClick={() => setCategory(c.name)}
                className={`flex items-center gap-2.5 px-3 py-3 rounded-[14px] border font-bold text-[14px] transition-all ${
                  category === c.name
                    ? "bg-white border-brand-primary text-brand-ink shadow-sm"
                    : "bg-white border-brand-border text-brand-muted"
                }`}
              >
                <span className="text-xl">{c.icon}</span>
                {c.name}
                {category === c.name && (
                  <Check className="w-4 h-4 text-brand-primary ml-auto" />
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Description */}
        <div>
          <label className="text-[11px] font-bold tracking-widest uppercase text-brand-muted">
            Description
          </label>
          <textarea
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            rows={3}
            placeholder="What's this club about?"
            className="w-full mt-1.5 bg-white border border-brand-border rounded-[14px] px-4 py-3 text-[15px] font-medium text-brand-ink placeholder:text-brand-muted outline-none focus:border-brand-primary transition-colors resize-none"
          />
        </div>

        {/* Visibility */}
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
          Create club
        </motion.button>
      </div>
    </div>
  );
}
