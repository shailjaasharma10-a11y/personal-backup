import {
  motion,
  AnimatePresence,
  useMotionValue,
  useTransform,
  useReducedMotion,
  type MotionValue,
} from "motion/react";
import { useMemo, useRef, useState } from "react";
import { Check, X, ArrowUp } from "lucide-react";
import ballImg from "../assets/tennis-ball.png";

/* ------------------------------------------------------------------ *
 * Interest taxonomy (from the Rally brief).
 * Parent categories open a subcategory sheet; flat categories toggle.
 * Each category carries a semantic accent used across the UI.
 * ------------------------------------------------------------------ */
export type InterestCategory = {
  id: string;
  name: string;
  hint: string;
  icon: string;
  accentBg: string; // pastel tile / selected wash
  accentText: string; // accent label colour
  accentRing: string; // selected ring colour
  subs?: string[];
};

const CATEGORIES: InterestCategory[] = [
  {
    id: "sports",
    name: "Sports",
    hint: "Tennis, footy, courts",
    icon: "🎾",
    accentBg: "bg-[#FFE9E0]",
    accentText: "text-[#C0492B]",
    accentRing: "ring-[#E9825E]",
    subs: [
      "Tennis",
      "Badminton",
      "Cricket",
      "Football",
      "Volleyball",
      "Table Tennis",
      "Chess",
      "Basketball",
    ],
  },
  {
    id: "fitness",
    name: "Fitness",
    hint: "Sweat sessions",
    icon: "💪",
    accentBg: "bg-[#E4F1E1]",
    accentText: "text-[#3F6B34]",
    accentRing: "ring-[#7FB86E]",
    subs: ["Gym", "Yoga", "CrossFit", "Pilates", "Running", "Dance / Zumba"],
  },
  {
    id: "gaming",
    name: "Gaming",
    hint: "Boards, cards, consoles",
    icon: "🎲",
    accentBg: "bg-[#ECE6FF]",
    accentText: "text-[#5B3FBF]",
    accentRing: "ring-[#9B82EA]",
    subs: ["Board Games", "Card Games", "Video Games", "Chess Puzzles"],
  },
  {
    id: "activity",
    name: "Activity",
    hint: "Move & explore",
    icon: "🚴",
    accentBg: "bg-[#DFEEF7]",
    accentText: "text-[#2C6E93]",
    accentRing: "ring-[#6BAAD0]",
    subs: ["Swimming", "Cycling", "Trekking", "Skating"],
  },
  {
    id: "mindfulness",
    name: "Mindfulness",
    hint: "Slow & centred",
    icon: "🧘",
    accentBg: "bg-[#E4F1EA]",
    accentText: "text-[#3E7A62]",
    accentRing: "ring-[#71BE9C]",
    subs: ["Meditation", "Breathwork", "Journaling", "Yoga"],
  },
  /* Flat categories — selected instantly, no subcategory sheet. */
  { id: "reading", name: "Reading", hint: "Book clubs", icon: "📚", accentBg: "bg-[#FBEEDD]", accentText: "text-[#9A6A2E]", accentRing: "ring-[#D9A961]" },
  { id: "music", name: "Music", hint: "Jam & gigs", icon: "🎧", accentBg: "bg-[#ECE6FF]", accentText: "text-[#5B3FBF]", accentRing: "ring-[#9B82EA]" },
  { id: "photography", name: "Photography", hint: "Photo walks", icon: "📷", accentBg: "bg-[#DFEEF7]", accentText: "text-[#2C6E93]", accentRing: "ring-[#6BAAD0]" },
  { id: "cooking", name: "Cooking", hint: "Bake & brunch", icon: "🍳", accentBg: "bg-[#FFE9E0]", accentText: "text-[#C0492B]", accentRing: "ring-[#E9825E]" },
  { id: "travel", name: "Travel", hint: "Weekend trips", icon: "✈️", accentBg: "bg-[#DFEEF7]", accentText: "text-[#2C6E93]", accentRing: "ring-[#6BAAD0]" },
  { id: "art", name: "Art & Craft", hint: "Paint nights", icon: "🎨", accentBg: "bg-[#E4F1EA]", accentText: "text-[#3E7A62]", accentRing: "ring-[#71BE9C]" },
  { id: "volunteering", name: "Volunteering", hint: "Give back", icon: "🤝", accentBg: "bg-[#E4F1E1]", accentText: "text-[#3F6B34]", accentRing: "ring-[#7FB86E]" },
  { id: "movies", name: "Movies", hint: "Screening nights", icon: "🎬", accentBg: "bg-[#FBEEDD]", accentText: "text-[#9A6A2E]", accentRing: "ring-[#D9A961]" },
];

const BATCH_SIZE = 4;
const SERVE_THRESHOLD = 46; // px of upward drag to launch

function vibrate(ms = 10) {
  try {
    if (navigator.vibrate) navigator.vibrate(ms);
  } catch {
    /* sandboxed iframes throw — ignore */
  }
}

export function TennisBallInterests({
  onComplete,
}: {
  onComplete: (interests: string[]) => void;
}) {
  const reduce = useReducedMotion();

  const [revealed, setRevealed] = useState(0);
  const [served, setServed] = useState(false);
  const [flying, setFlying] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [sheetCat, setSheetCat] = useState<InterestCategory | null>(null);

  const y = useMotionValue(0);
  const glow = useTransform(y, [-120, 0], [0.9, 0.25]);
  const leaving = useRef(false);

  const allRevealed = revealed >= CATEGORIES.length;
  const visible = CATEGORIES.slice(0, revealed);

  const serve = () => {
    if (leaving.current || allRevealed) return;
    leaving.current = true;
    vibrate(14);

    const land = () => {
      setServed(true);
      setRevealed((r) => Math.min(r + BATCH_SIZE, CATEGORIES.length));
      y.set(0);
      setFlying(false);
      leaving.current = false;
    };

    if (reduce) return land();
    setFlying(true);
    window.setTimeout(land, 340);
  };

  const handleDragEnd = (
    _: unknown,
    info: { offset: { y: number }; velocity: { y: number } },
  ) => {
    if (info.offset.y < -SERVE_THRESHOLD || info.velocity.y < -450) serve();
    else y.set(0);
  };

  const toggleLeaf = (name: string) => {
    vibrate(8);
    setSelected((p) =>
      p.includes(name) ? p.filter((n) => n !== name) : [...p, name],
    );
  };

  const openCategory = (cat: InterestCategory) => {
    if (cat.subs) setSheetCat(cat);
    else toggleLeaf(cat.name);
  };

  const catCount = (cat: InterestCategory) =>
    cat.subs ? cat.subs.filter((s) => selected.includes(s)).length : 0;

  const canContinue = selected.length >= 1;

  return (
    <div className="flex flex-col h-full w-full bg-brand-paper overflow-hidden">
      {/* Header */}
      <div className="px-6 pt-16 pb-2 shrink-0">
        <p className="text-[11px] font-bold tracking-[0.22em] text-brand-muted uppercase mb-2">
          Step 3 of 3 • Your Interests
        </p>
        <h1 className="font-display text-[32px] font-black text-brand-ink tracking-tight leading-[1.02]">
          What moves you?
        </h1>
        <p className="text-brand-muted text-[14px] font-medium leading-relaxed mt-1.5">
          {served
            ? "Tap the ones you love. Serve again for more."
            : "Serve the ball to rally your interests onto the court."}
        </p>
      </div>

      {/* Selected chips summary */}
      <AnimatePresence initial={false}>
        {selected.length > 0 && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="shrink-0 overflow-hidden"
          >
            <div className="flex gap-2 overflow-x-auto no-scrollbar px-6 py-3">
              {selected.map((s) => (
                <motion.button
                  key={s}
                  layout
                  initial={{ scale: 0.6, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.6, opacity: 0 }}
                  onClick={() => toggleLeaf(s)}
                  className="shrink-0 flex items-center gap-1.5 bg-brand-primary text-white pl-3 pr-2 py-1.5 rounded-full text-[12px] font-bold"
                >
                  {s}
                  <X className="w-3.5 h-3.5 stroke-[3]" />
                </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Body */}
      {!served ? (
        <ServeCourt
          y={y}
          glow={glow}
          flying={flying}
          reduce={!!reduce}
          onServe={serve}
          onDragEnd={handleDragEnd}
        />
      ) : (
        <div className="flex-1 overflow-y-auto no-scrollbar px-6 pb-4 min-h-0">
          <div className="grid grid-cols-2 gap-3 pt-1">
            {visible.map((cat, i) => {
              const isNew = i >= revealed - BATCH_SIZE;
              const count = catCount(cat);
              const active = cat.subs ? count > 0 : selected.includes(cat.name);
              const delay = reduce ? 0 : (i % BATCH_SIZE) * 0.075;
              return (
                <motion.button
                  key={cat.id}
                  type="button"
                  onClick={() => openCategory(cat)}
                  initial={
                    isNew
                      ? reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: -48, scale: 0.9 }
                      : false
                  }
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  transition={
                    reduce
                      ? { duration: 0.2, delay }
                      : { type: "spring", stiffness: 500, damping: 22, delay }
                  }
                  whileTap={{ scale: 0.96 }}
                  className={`relative text-left rounded-[20px] p-4 border transition-colors duration-200 ${
                    active
                      ? `${cat.accentBg} border-transparent ring-2 ${cat.accentRing}`
                      : "bg-brand-surface border-brand-border"
                  }`}
                >
                  <div
                    className={`w-12 h-12 rounded-2xl flex items-center justify-center text-[24px] mb-3 ${cat.accentBg}`}
                  >
                    {cat.icon}
                  </div>
                  <p className="font-bold text-[15px] text-brand-ink leading-tight">
                    {cat.name}
                  </p>
                  <p
                    className={`text-[12px] font-semibold mt-0.5 ${
                      active && cat.subs ? cat.accentText : "text-brand-muted"
                    }`}
                  >
                    {active && cat.subs ? `${count} selected` : cat.hint}
                  </p>

                  <AnimatePresence>
                    {active && (
                      <motion.span
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        exit={{ scale: 0 }}
                        transition={{ type: "spring", stiffness: 600, damping: 18 }}
                        className="absolute top-3 right-3 w-6 h-6 rounded-full flex items-center justify-center bg-brand-primary text-white shadow-sm"
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3.5]" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </motion.button>
              );
            })}
          </div>

          {!allRevealed && (
            <p className="text-center text-[12px] text-brand-muted font-semibold mt-5 mb-1">
              Serve again to reveal {CATEGORIES.length - revealed} more
            </p>
          )}
        </div>
      )}

      {/* Footer */}
      <div className="shrink-0 px-6 pt-3 pb-8 border-t border-brand-border bg-brand-paper">
        {served ? (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-bold text-brand-ink">
                {selected.length > 0
                  ? `${selected.length} interest${selected.length > 1 ? "s" : ""} picked`
                  : "Pick at least one"}
              </span>
              {!allRevealed && (
                <motion.button
                  type="button"
                  onClick={serve}
                  whileTap={{ scale: 0.94 }}
                  className="flex items-center gap-2 pl-1.5 pr-3.5 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary font-bold text-[12px] active:scale-95 transition-transform"
                >
                  <span className="w-6 h-6 shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.25)]">
                    <TennisBall />
                  </span>
                  Serve again
                  <span className="text-brand-primary/60">
                    · {CATEGORIES.length - revealed}
                  </span>
                </motion.button>
              )}
            </div>
            <button
              type="button"
              disabled={!canContinue}
              onClick={() => canContinue && onComplete(selected)}
              className={`w-full py-3.5 rounded-2xl font-bold text-[15px] transition-all active:scale-[0.98] ${
                canContinue
                  ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/25"
                  : "bg-brand-border text-brand-muted cursor-not-allowed"
              }`}
            >
              Continue
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => {
              setServed(true);
              setRevealed(CATEGORIES.length);
            }}
            className="w-full py-3 text-center text-[13px] font-bold text-brand-muted active:scale-95 transition-transform"
          >
            Skip the serve — show all interests
          </button>
        )}
      </div>

      {/* Subcategory bottom sheet */}
      <AnimatePresence>
        {sheetCat && (
          <SubcategorySheet
            category={sheetCat}
            selected={selected}
            onToggle={toggleLeaf}
            onClose={() => setSheetCat(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

/* Pre-serve hero: the court + the single draggable/tappable ball. */
function ServeCourt({
  y,
  glow,
  flying,
  reduce,
  onServe,
  onDragEnd,
}: {
  y: MotionValue<number>;
  glow: MotionValue<number>;
  flying: boolean;
  reduce: boolean;
  onServe: () => void;
  onDragEnd: (e: unknown, info: { offset: { y: number }; velocity: { y: number } }) => void;
}) {
  return (
    <div className="flex-1 min-h-0 relative flex flex-col items-center justify-center px-6">
      {/* Court */}
      <div className="relative w-full max-w-[300px] aspect-[3/4] rounded-[32px] overflow-hidden bg-gradient-to-b from-brand-primary/12 to-brand-primary/[0.04] border border-brand-border">
        {/* court markings */}
        <div className="absolute inset-6 border-2 border-brand-primary/25 rounded-sm" />
        <div className="absolute left-6 right-6 top-1/2 h-[3px] bg-brand-primary/30 -translate-y-1/2" />
        <div className="absolute top-6 bottom-6 left-1/2 w-[2px] bg-brand-primary/20 -translate-x-1/2" />
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-24 h-16 border-2 border-brand-primary/20 rounded-sm" />

        {/* target ring at top (where the ball lands) */}
        <motion.div
          aria-hidden
          animate={reduce ? {} : { scale: [1, 1.12, 1], opacity: [0.35, 0.6, 0.35] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-8 left-1/2 -translate-x-1/2 w-12 h-12 rounded-full border-[3px] border-dashed border-brand-primary/50"
        />

        {/* ball shadow */}
        <motion.div
          aria-hidden
          style={{ opacity: glow }}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 w-16 h-4 rounded-full bg-black/15 blur-md"
        />

        {/* the ball */}
        <motion.button
          type="button"
          aria-label="Serve the ball to reveal interests"
          drag="y"
          dragConstraints={{ top: -170, bottom: 0 }}
          dragElastic={0.25}
          dragSnapToOrigin
          onDragEnd={onDragEnd}
          onTap={onServe}
          style={{ y }}
          animate={
            flying
              ? reduce
                ? {}
                : { y: -210, rotate: 400, opacity: [1, 1, 0] }
              : reduce
                ? {}
                : { scale: [1, 1.05, 1] }
          }
          transition={
            flying
              ? { duration: 0.34, ease: "easeOut" }
              : { duration: 1.3, repeat: Infinity, ease: "easeInOut" }
          }
          className="absolute bottom-9 left-1/2 -translate-x-1/2 w-[92px] h-[92px] cursor-grab active:cursor-grabbing touch-none select-none drop-shadow-[0_12px_20px_rgba(90,114,71,0.35)]"
        >
          <TennisBall />
        </motion.button>
      </div>

      {/* Serve prompt */}
      <motion.div
        animate={reduce ? {} : { y: [0, -6, 0] }}
        transition={{ duration: 1.4, repeat: Infinity, ease: "easeInOut" }}
        className="mt-6 flex items-center gap-2 text-brand-primary"
      >
        <span className="w-7 h-7 rounded-full bg-brand-primary/12 flex items-center justify-center">
          <ArrowUp className="w-4 h-4 stroke-[3]" />
        </span>
        <span className="text-[14px] font-bold">Drag up to serve — or tap</span>
      </motion.div>
    </div>
  );
}

/* Rendered 3D tennis ball (transparent PNG). */
function TennisBall() {
  return (
    <img
      src={ballImg}
      alt=""
      draggable={false}
      className="block w-full h-full object-contain select-none pointer-events-none"
    />
  );
}

/* Bottom sheet for picking subcategories of a parent interest. */
function SubcategorySheet({
  category,
  selected,
  onToggle,
  onClose,
}: {
  category: InterestCategory;
  selected: string[];
  onToggle: (name: string) => void;
  onClose: () => void;
}) {
  const count = useMemo(
    () => category.subs?.filter((s) => selected.includes(s)).length ?? 0,
    [category, selected],
  );

  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="absolute inset-0 z-40 bg-black/40 backdrop-blur-[2px]"
      />
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", stiffness: 380, damping: 34 }}
        className="absolute inset-x-0 bottom-0 z-50 bg-brand-paper rounded-t-[28px] p-6 pb-8 shadow-[0_-10px_40px_rgba(0,0,0,0.2)]"
      >
        <div className="w-10 h-1.5 rounded-full bg-brand-border mx-auto mb-5" />
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-3">
            <div
              className={`w-11 h-11 rounded-2xl flex items-center justify-center text-[22px] ${category.accentBg}`}
            >
              {category.icon}
            </div>
            <div>
              <h2 className="font-display text-[20px] font-black text-brand-ink leading-none">
                {category.name}
              </h2>
              <p className="text-[12px] text-brand-muted font-medium mt-1">
                Pick what you're into
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-9 h-9 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex flex-wrap gap-2.5 mt-5 mb-6">
          {category.subs?.map((sub) => {
            const on = selected.includes(sub);
            return (
              <button
                key={sub}
                type="button"
                onClick={() => onToggle(sub)}
                className={`px-4 py-2.5 rounded-full text-[14px] font-bold border transition-all active:scale-95 ${
                  on
                    ? "bg-brand-primary text-white border-transparent shadow-sm"
                    : "bg-brand-surface text-brand-ink border-brand-border"
                }`}
              >
                {sub}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-3.5 rounded-2xl bg-brand-primary text-white font-bold text-[15px] shadow-lg shadow-brand-primary/25 active:scale-[0.98] transition-transform"
        >
          {count > 0 ? `Add ${count} • Done` : "Done"}
        </button>
      </motion.div>
    </>
  );
}
