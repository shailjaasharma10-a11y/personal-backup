import { motion } from "motion/react";
import { Users, Calendar } from "lucide-react";

export type Community = {
  id: string;
  name: string;
  memberCount: number;
  eventsPerMonth: number;
  joined: boolean;
  avatar?: string;
};

export function CommunityCard({ community }: { community: Community }) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      className="h-full flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4 cursor-pointer active:scale-95 transition-transform"
    >
      {/* Avatar placeholder */}
      <div className="w-12 h-12 rounded-[12px] bg-gradient-to-br from-brand-primary/20 to-brand-primary/10 flex items-center justify-center text-[20px] font-bold text-brand-primary">
        {community.name.charAt(0)}
      </div>

      {/* Name */}
      <p className="font-bold text-[14px] text-brand-ink leading-tight">
        {community.name}
      </p>

      {/* Stats */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium">
          <Users className="w-3.5 h-3.5" />
          <span>{community.memberCount} members</span>
        </div>
        <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium">
          <Calendar className="w-3.5 h-3.5" />
          <span>{community.eventsPerMonth} events/month</span>
        </div>
      </div>

      {/* Status badge */}
      <div className="pt-1">
        <span
          className={`inline-flex text-[11px] font-bold px-2 py-1 rounded-full ${
            community.joined
              ? "bg-brand-primary text-white"
              : "bg-brand-border text-brand-muted"
          }`}
        >
          {community.joined ? "Joined" : "Join"}
        </span>
      </div>
    </motion.div>
  );
}
