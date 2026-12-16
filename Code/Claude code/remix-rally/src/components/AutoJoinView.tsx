import { motion } from "motion/react";
import { useEffect, useMemo, useState } from "react";
import { Check, Users } from "lucide-react";

/* ------------------------------------------------------------------ *
 * Auto-join step. Takes the interests picked on the tennis-ball screen
 * and reveals the communities Rally is dropping the user into — each
 * animating from "Joining…" to a joined ✓ state, then "Enter Rally".
 * ------------------------------------------------------------------ */

type Community = {
  name: string;
  category: string;
  corp: string;
  members: number;
  img: string;
  /* Lower-cased interest labels that route a user into this community. */
  match: string[];
};

const COMMUNITY_POOL: Community[] = [
  {
    name: "Racquet Club",
    category: "Sports",
    corp: "Acme Corp",
    members: 182,
    img: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600&auto=format&fit=crop",
    match: ["tennis", "badminton", "table tennis", "sports"],
  },
  {
    name: "5-a-side League",
    category: "Sports",
    corp: "Acme Corp",
    members: 96,
    img: "https://images.unsplash.com/photo-1574629810360-7efbbe195018?q=80&w=600&auto=format&fit=crop",
    match: ["football", "basketball", "volleyball", "cricket", "sports"],
  },
  {
    name: "Morning Runners",
    category: "Fitness",
    corp: "Acme Corp",
    members: 210,
    img: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop",
    match: ["running", "cycling", "crossfit", "gym", "fitness"],
  },
  {
    name: "Yoga & Stillness",
    category: "Mindfulness",
    corp: "Acme Corp",
    members: 138,
    img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=600&auto=format&fit=crop",
    match: [
      "yoga",
      "pilates",
      "meditation",
      "breathwork",
      "journaling",
      "mindfulness",
    ],
  },
  {
    name: "Board Games HQ",
    category: "Gaming",
    corp: "Acme Corp",
    members: 65,
    img: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffaed?q=80&w=600&auto=format&fit=crop",
    match: [
      "board games",
      "card games",
      "video games",
      "chess",
      "chess puzzles",
      "gaming",
    ],
  },
  {
    name: "Photography Club",
    category: "Creative",
    corp: "Acme Corp",
    members: 124,
    img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop",
    match: ["photography", "art & craft", "movies", "music"],
  },
  {
    name: "Trailblazers",
    category: "Activity",
    corp: "Acme Corp",
    members: 88,
    img: "https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=600&auto=format&fit=crop",
    match: ["trekking", "cycling", "swimming", "skating", "travel", "activity"],
  },
  {
    name: "Supper & Social",
    category: "Social",
    corp: "Acme Corp",
    members: 156,
    img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=600&auto=format&fit=crop",
    match: ["cooking", "reading", "volunteering", "movies", "travel"],
  },
];

export function AutoJoinView({
  interests,
  onComplete,
}: {
  interests: string[];
  onComplete: () => void;
}) {
  const lower = useMemo(
    () => interests.map((i) => i.toLowerCase()),
    [interests],
  );

  // Match communities to the picked interests; always keep it feeling
  // rewarding with a sensible fallback if matching is sparse.
  const matched = useMemo(() => {
    const hits = COMMUNITY_POOL.filter((c) =>
      c.match.some((m) => lower.includes(m)),
    );
    const pool = hits.length >= 2 ? hits : COMMUNITY_POOL.slice(0, 3);
    return pool.slice(0, 4);
  }, [lower]);

  // Reveal + "join" each community one after another.
  const [joined, setJoined] = useState(0);
  const done = joined >= matched.length;

  useEffect(() => {
    if (done) return;
    const t = window.setTimeout(() => {
      try {
        if (navigator.vibrate) navigator.vibrate(8);
      } catch {
        /* ignore */
      }
      setJoined((j) => j + 1);
    }, 520);
    return () => window.clearTimeout(t);
  }, [joined, done, matched.length]);

  return (
    <div className="flex flex-col h-full w-full bg-brand-paper">
      <div className="px-6 pt-16 pb-4 shrink-0">
        <motion.div
          initial={{ scale: 0, rotate: -20 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 16 }}
          className="w-14 h-14 rounded-2xl bg-brand-primary/15 flex items-center justify-center mb-5"
        >
          <Users className="w-7 h-7 text-brand-primary" />
        </motion.div>
        <h1 className="font-display text-[30px] font-black text-brand-ink tracking-tight leading-[1.05] mb-2">
          We found your crew
        </h1>
        <p className="text-brand-muted text-[14px] font-medium leading-relaxed">
          Based on what moves you, we're dropping you into{" "}
          <span className="text-brand-primary font-bold">
            {matched.length} communities
          </span>{" "}
          across your company.
        </p>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar px-6 pb-4 space-y-3">
        {matched.map((c, i) => {
          const isJoined = i < joined;
          return (
            <motion.div
              key={c.name}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.12, type: "spring", stiffness: 420, damping: 26 }}
              className="flex items-center gap-3.5 bg-brand-surface border border-brand-border rounded-[20px] p-3"
            >
              <div className="w-14 h-14 rounded-2xl overflow-hidden shrink-0">
                <img
                  src={c.img}
                  alt={c.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-bold text-[15px] text-brand-ink truncate">
                  {c.name}
                </p>
                <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium mt-0.5">
                  <span className="inline-flex items-center bg-brand-primary-light text-brand-primary px-1.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide">
                    {c.category}
                  </span>
                  <span>{c.members} members</span>
                </div>
              </div>
              <motion.div
                initial={false}
                animate={
                  isJoined
                    ? { scale: 1, backgroundColor: "var(--color-brand-primary)" }
                    : { scale: 1 }
                }
                className={`shrink-0 h-9 rounded-full flex items-center justify-center font-bold text-[12px] transition-colors ${
                  isJoined
                    ? "w-9 bg-brand-primary text-white"
                    : "w-[74px] bg-brand-border text-brand-muted"
                }`}
              >
                {isJoined ? (
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", stiffness: 600, damping: 18 }}
                  >
                    <Check className="w-4 h-4 stroke-[3.5]" />
                  </motion.span>
                ) : (
                  "Joining…"
                )}
              </motion.div>
            </motion.div>
          );
        })}
      </div>

      <div className="shrink-0 px-6 pt-3 pb-8 bg-brand-paper">
        <button
          type="button"
          onClick={onComplete}
          disabled={!done}
          className={`w-full py-4 rounded-2xl font-bold text-[16px] transition-all active:scale-[0.98] ${
            done
              ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/25"
              : "bg-brand-border text-brand-muted cursor-not-allowed"
          }`}
        >
          {done ? "Enter Rally" : "Setting things up…"}
        </button>
      </div>
    </div>
  );
}
