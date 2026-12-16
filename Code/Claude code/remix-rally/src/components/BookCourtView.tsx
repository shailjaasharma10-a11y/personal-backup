import { motion } from "motion/react";
import { ArrowLeft, Calendar, Clock, MapPin, Search } from "lucide-react";
import { useState } from "react";

export function BookCourtView({ onBack }: { onBack: () => void }) {
  const [selectedDate, setSelectedDate] = useState(0);

  const courts = [
    {
      name: "HQ Rooftop Court",
      distance: "0.2 km",
      available: ["18:00", "19:00", "21:00"],
      type: "Tennis",
    },
    {
      name: "Downtown Arena",
      distance: "1.5 km",
      available: ["17:00", "18:00"],
      type: "Badminton",
    },
    {
      name: "Westside Sports Complex",
      distance: "3.1 km",
      available: ["06:00", "07:00", "19:00", "20:00"],
      type: "Tennis",
    },
  ];

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      <div className="bg-brand-paper px-6 pt-12 pb-4 border-b border-brand-border sticky top-0 z-10">
        <div className="flex items-center gap-4 mb-4">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-brand-surface flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <h1 className="text-2xl font-black text-brand-ink tracking-tight">
            Book a Court
          </h1>
        </div>

        <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
          {["Today", "Tomorrow", "Wed", "Thu", "Fri"].map((day, i) => (
            <button
              key={i}
              onClick={() => setSelectedDate(i)}
              className={`shrink-0 px-5 py-2.5 rounded-xl font-bold text-[14px] transition-colors ${
                selectedDate === i
                  ? "bg-brand-onyx text-white"
                  : "bg-brand-surface text-brand-ink hover:bg-gray-200"
              }`}
            >
              {day}
            </button>
          ))}
        </div>
      </div>

      <div className="p-6 space-y-4">
        {courts.map((court, i) => (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            key={i}
            className="bg-brand-paper rounded-[24px] p-5 border border-brand-border shadow-sm"
          >
            <div className="flex justify-between items-start mb-4">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-[10px] font-bold tracking-widest text-brand-primary uppercase">
                    {court.type}
                  </span>
                </div>
                <h3 className="font-bold text-[16px] text-brand-ink mb-1.5">
                  {court.name}
                </h3>
                <div className="flex items-center gap-1.5 text-[12px] text-brand-muted font-medium">
                  <MapPin className="w-3.5 h-3.5" />
                  {court.distance}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-[12px] font-bold text-brand-ink">
                Available Slots
              </p>
              <div className="flex flex-wrap gap-2">
                {court.available.map((slot, j) => (
                  <button
                    key={j}
                    className="px-4 py-2 rounded-xl bg-brand-primary-light text-brand-primary font-bold text-[13px] hover:bg-brand-primary hover:text-white transition-colors"
                  >
                    {slot}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
