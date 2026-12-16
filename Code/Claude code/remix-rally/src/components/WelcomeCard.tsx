import { motion } from "motion/react";
import { ChevronRight } from "lucide-react";

export function WelcomeCard({
  userName = "User",
  upcomingEventCount = 0,
  newMembersCount = 0,
  onBrowseAll,
}: {
  userName?: string;
  upcomingEventCount?: number;
  newMembersCount?: number;
  onBrowseAll?: () => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="mx-6 mt-4 mb-6 flex flex-col gap-3 bg-gradient-to-br from-brand-primary/10 to-brand-primary/5 border border-brand-primary/20 rounded-[24px] p-6"
    >
      <div className="flex items-center justify-between">
        <div className="flex-1">
          <p className="text-[14px] text-brand-muted font-medium mb-1">
            Welcome back,
          </p>
          <h2 className="font-display text-[28px] font-black text-brand-ink leading-tight">
            {userName}! 👋
          </h2>
        </div>
      </div>

      <div className="flex flex-col gap-2 pt-2">
        {upcomingEventCount > 0 && (
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-brand-muted font-medium">
              Upcoming events
            </span>
            <span className="font-bold text-brand-primary">
              {upcomingEventCount} new
            </span>
          </div>
        )}
        {newMembersCount > 0 && (
          <div className="flex items-center justify-between text-[13px]">
            <span className="text-brand-muted font-medium">New members</span>
            <span className="font-bold text-brand-primary">
              {newMembersCount} joined
            </span>
          </div>
        )}
      </div>

      {onBrowseAll && (
        <motion.button
          type="button"
          onClick={onBrowseAll}
          whileTap={{ scale: 0.96 }}
          className="mt-2 flex items-center justify-center gap-1.5 py-2.5 rounded-[12px] bg-brand-primary text-white text-[13px] font-bold active:scale-95 transition-transform"
        >
          Browse All Updates
          <ChevronRight className="w-4 h-4" />
        </motion.button>
      )}
    </motion.div>
  );
}
