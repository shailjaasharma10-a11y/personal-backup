import { motion } from "motion/react";
import { Users } from "lucide-react";

export type SuggestedCommunity = {
  id: string;
  name: string;
  memberCount: number;
  reason: string;
};

export function SuggestedCommunityCard({
  community,
  onJoin,
}: {
  community: SuggestedCommunity;
  onJoin?: () => void;
}) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4 cursor-pointer active:scale-95 transition-transform"
    >
      {/* Avatar placeholder */}
      <div className="w-12 h-12 rounded-[12px] bg-gradient-to-br from-brand-primary/30 to-brand-primary/10 flex items-center justify-center text-[20px] font-bold text-brand-primary">
        {community.name.charAt(0)}
      </div>

      {/* Name */}
      <p className="font-bold text-[14px] text-brand-ink leading-tight">
        {community.name}
      </p>

      {/* Member count */}
      <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium">
        <Users className="w-3.5 h-3.5" />
        <span>{community.memberCount} members</span>
      </div>

      {/* Reason */}
      <p className="text-[11px] text-brand-muted font-medium">
        {community.reason}
      </p>

      {/* Join button */}
      <motion.button
        type="button"
        onClick={onJoin}
        whileTap={{ scale: 0.95 }}
        className="w-full py-2.5 bg-brand-primary text-white rounded-[12px] text-[12px] font-bold active:scale-95 transition-transform mt-auto"
      >
        Join Community
      </motion.button>
    </motion.div>
  );
}
