import { motion } from "motion/react";
import { Calendar, MapPin, Users } from "lucide-react";

export type Event = {
  id: string;
  title: string;
  date: string; // ISO
  time: string; // HH:MM
  location: string;
  spotsTotal: number;
  spotsFilled: number;
  organizer: string;
  sport: string;
  difficulty: string;
  rsvpd?: boolean;
};

const SPORT_ICONS: Record<string, string> = {
  tennis: "🎾",
  fitness: "💪",
  cycling: "🚴",
  running: "🏃",
  yoga: "🧘",
  default: "⚽",
};

export function EventCard({
  event,
  onDetails,
  onCancel,
}: {
  event: Event;
  onDetails?: () => void;
  onCancel?: () => void;
}) {
  const icon = SPORT_ICONS[event.sport.toLowerCase()] || SPORT_ICONS.default;
  const spotsFree = event.spotsTotal - event.spotsFilled;
  const dateObj = new Date(event.date);
  const dateStr = dateObj.toLocaleDateString("en-IN", {
    month: "short",
    day: "numeric",
  });

  return (
    <motion.div
      whileHover={{ scale: 1.01 }}
      whileTap={{ scale: 0.99 }}
      className="flex flex-col gap-3 bg-brand-surface border border-brand-border rounded-[20px] p-4 cursor-pointer active:scale-95 transition-transform"
    >
      {/* Header: icon, date, time */}
      <div className="flex items-start justify-between">
        <div className="flex items-start gap-2">
          <span className="text-[20px]">{icon}</span>
          <div className="flex flex-col gap-0.5">
            <p className="text-[12px] font-bold text-brand-primary">
              {dateStr} • {event.time}
            </p>
            <p className="text-[13px] font-bold text-brand-ink leading-tight">
              {event.title}
            </p>
          </div>
        </div>
      </div>

      {/* Location */}
      <div className="flex items-center gap-1.5 text-[12px] text-brand-muted font-medium">
        <MapPin className="w-3.5 h-3.5" />
        <span className="truncate">{event.location}</span>
      </div>

      {/* Spots + Organizer */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-[12px] text-brand-muted font-medium">
          <Users className="w-3.5 h-3.5" />
          <span>{spotsFree}/{event.spotsTotal} spots</span>
        </div>
        <span className="text-[11px] font-semibold text-brand-muted">
          by {event.organizer}
        </span>
      </div>

      {/* Buttons */}
      <div className="flex gap-2 pt-2">
        <motion.button
          type="button"
          onClick={onDetails}
          whileTap={{ scale: 0.95 }}
          className="flex-1 py-2 bg-brand-primary/10 text-brand-primary rounded-[12px] text-[12px] font-bold active:scale-95 transition-transform"
        >
          Details
        </motion.button>
        {event.rsvpd && (
          <motion.button
            type="button"
            onClick={onCancel}
            whileTap={{ scale: 0.95 }}
            className="flex-1 py-2 bg-brand-border text-brand-muted rounded-[12px] text-[12px] font-bold active:scale-95 transition-transform"
          >
            Cancel
          </motion.button>
        )}
      </div>
    </motion.div>
  );
}
