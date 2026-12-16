import { motion } from "motion/react";
import { Trophy, Zap } from "lucide-react";

export type Champion = {
  id: string;
  name: string;
  sport: string;
  rank: number;
  wins: number;
  tournaments: number;
  followed?: boolean;
};

const SPORT_ICONS: Record<string, string> = {
  tennis: "🎾",
  fitness: "💪",
  cycling: "🚴",
  running: "🏃",
  yoga: "🧘",
  default: "⚽",
};

export function ChampionCard({
  champion,
  onFollow,
  onChallenge,
}: {
  champion: Champion;
  onFollow?: () => void;
  onChallenge?: () => void;
}) {
  const icon = SPORT_ICONS[champion.sport.toLowerCase()] || SPORT_ICONS.default;

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4 cursor-pointer active:scale-95 transition-transform"
    >
      {/* Avatar + sport + rank */}
      <div className="flex items-start justify-between">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary/60 flex items-center justify-center text-[24px] font-bold">
          {icon}
        </div>
        <div className="flex items-center gap-1 bg-brand-primary/15 text-brand-primary rounded-full px-2 py-1">
          <Trophy className="w-3 h-3" />
          <span className="text-[11px] font-bold">#{champion.rank}</span>
        </div>
      </div>

      {/* Name */}
      <p className="font-bold text-[14px] text-brand-ink leading-tight">
        {champion.name}
      </p>

      {/* Sport label */}
      <p className="text-[12px] text-brand-muted font-medium">
        {champion.sport}
      </p>

      {/* Stats */}
      <div className="flex items-center gap-3 text-[12px] font-semibold">
        <span className="text-brand-primary">
          <Zap className="w-3.5 h-3.5 inline mr-0.5" />
          {champion.wins} wins
        </span>
        <span className="text-brand-muted">
          {champion.tournaments} tournaments
        </span>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-2">
        <motion.button
          type="button"
          onClick={onFollow}
          whileTap={{ scale: 0.95 }}
          className={`flex-1 py-2 rounded-[12px] text-[12px] font-bold active:scale-95 transition-transform ${
            champion.followed
              ? "bg-brand-border text-brand-muted"
              : "bg-brand-primary/10 text-brand-primary"
          }`}
        >
          {champion.followed ? "Following" : "Follow"}
        </motion.button>
        <motion.button
          type="button"
          onClick={onChallenge}
          whileTap={{ scale: 0.95 }}
          className="flex-1 py-2 bg-brand-primary text-white rounded-[12px] text-[12px] font-bold active:scale-95 transition-transform"
        >
          Challenge
        </motion.button>
      </div>
    </motion.div>
  );
}
