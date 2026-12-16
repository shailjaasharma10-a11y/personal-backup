import { motion } from "motion/react";

export type Challenge = {
  id: string;
  name: string;
  sport: string;
  daysRemaining: number;
  totalDays: number;
  participantCount: number;
  userRank: number;
  progress: number;
};

const SPORT_ICONS: Record<string, string> = {
  tennis: "🎾",
  fitness: "💪",
  cycling: "🚴",
  running: "🏃",
  yoga: "🧘",
  default: "⚽",
};

export function ChallengeCard({ challenge }: { challenge: Challenge }) {
  const icon = SPORT_ICONS[challenge.sport.toLowerCase()] || SPORT_ICONS.default;
  const progressPercent = (challenge.progress || 0) / challenge.totalDays * 100;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4 cursor-pointer active:scale-95 transition-transform"
    >
      <div className="flex items-center justify-between">
        <span className="text-[24px]">{icon}</span>
        <span className="text-[11px] font-bold text-brand-muted">
          {challenge.daysRemaining}d left
        </span>
      </div>

      <div className="flex flex-col gap-1">
        <p className="font-bold text-[14px] text-brand-ink leading-tight truncate">
          {challenge.name}
        </p>
        <p className="text-[12px] text-brand-muted">
          Rank #{challenge.userRank} • {challenge.participantCount} in
        </p>
      </div>

      {/* Progress bar */}
      <div className="w-full h-1.5 bg-brand-border rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progressPercent}%` }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-brand-primary to-brand-primary/70"
        />
      </div>

      <p className="text-[11px] font-semibold text-brand-muted">
        {challenge.progress}/{challenge.totalDays} days
      </p>
    </motion.div>
  );
}
