import { motion, type PanInfo } from "motion/react";
import { useState } from "react";
import { ArrowRight, Sparkles, Building2 } from "lucide-react";
import { type CommunityDetail } from "./CommunityView";

type Suggestion = {
  id: string;
  name: string;
  category: string;
  corp: string;
  date: string;
  description: string;
  cta: string;
  route: string;
  img: string;
  members: number;
  avatars: string[];
};

const SUGGESTIONS: Suggestion[] = [
  {
    id: "tennis-league",
    name: "Tennis League",
    category: "Because you love Racquet Sports",
    corp: "Acme Corp",
    date: "06/29/2026",
    description: "Competitive summer league. Advanced players welcome.",
    cta: "Join Community",
    route: "community",
    img: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=600&auto=format&fit=crop",
    members: 487,
    avatars: [
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=80&auto=format&fit=crop",
    ],
  },
  {
    id: "company-stepathon",
    name: "Company Stepathon",
    category: "Trending Challenge",
    corp: "Acme Corp",
    date: "Jun 1 - 30",
    description: "Step up for your team! 100k step challenge this month.",
    cta: "Join Challenge",
    route: "stepathon",
    img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?q=80&w=600&auto=format&fit=crop",
    members: 542,
    avatars: [
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=80&auto=format&fit=crop",
    ],
  },
  {
    id: "weekend-runs",
    name: "Weekend Runs",
    category: "Because you love Run & Ride",
    corp: "Acme Wellness",
    date: "06/22/2026",
    description: "Early morning runs through downtown. All paces welcome.",
    cta: "Join Community",
    route: "community",
    img: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop",
    members: 312,
    avatars: [
      "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1463453091185-61582044d556?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=80&auto=format&fit=crop",
    ],
  },
  {
    id: "quarterly-hackathon",
    name: "Quarterly Hackathon",
    category: "Suggested Event",
    corp: "Acme Engineering",
    date: "Oct 10 - 12",
    description: "Build something amazing in 48 hours. Prizes to be won!",
    cta: "Learn More",
    route: "challenge",
    img: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?q=80&w=600&auto=format&fit=crop",
    members: 80,
    avatars: [
      "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1521119989659-a83eee488004?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=80&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=80&auto=format&fit=crop",
    ],
  },
];

const PEEK = 38;

export function SuggestedHero({
  onNavigate,
}: {
  onNavigate?: (route: string, payload?: CommunityDetail) => void;
}) {
  const [index, setIndex] = useState(0);
  const count = SUGGESTIONS.length;

  const handleDragEnd = (_: unknown, info: PanInfo) => {
    const threshold = 60;
    if (info.offset.x < -threshold && index < count - 1) {
      setIndex(index + 1);
    } else if (info.offset.x > threshold && index > 0) {
      setIndex(index - 1);
    }
  };

  return (
    <section>
      <div className="px-6 mb-3 flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-brand-primary" />
        <div>
          <h4 className="font-bold text-brand-ink text-[17px] tracking-tight leading-none">
            Suggested for you
          </h4>
        </div>
      </div>

      <div className="relative h-[260px] overflow-hidden">
        {SUGGESTIONS.map((s, i) => {
          const offset = i - index;
          const isActive = offset === 0;
          const distance = Math.abs(offset);
          return (
            <motion.div
              key={s.id}
              drag={isActive ? "x" : false}
              dragSnapToOrigin
              dragElastic={0.5}
              dragConstraints={{ left: 0, right: 0 }}
              onDragEnd={isActive ? handleDragEnd : undefined}
              animate={{
                x: offset * PEEK,
                scale: 1 - Math.min(distance, 2) * 0.08,
                opacity: distance > 2 ? 0 : 1 - distance * 0.35,
              }}
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
              style={{
                left: "calc(50% - 150px)",
                zIndex: count - distance,
                pointerEvents: distance > 1 ? "none" : "auto",
              }}
              className={`absolute top-2 w-[300px] h-[236px] rounded-[28px] overflow-hidden shadow-xl ${
                isActive ? "cursor-grab active:cursor-grabbing" : ""
              }`}
            >
              <img
                src={s.img}
                alt={s.name}
                draggable={false}
                className="absolute inset-0 w-full h-full object-cover pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/55 to-black/15" />

              {/* Top row */}
              <div className="absolute top-3 left-3 right-3 flex items-start gap-2">
                <span className="bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white max-w-[220px] truncate">
                  {s.category}
                </span>
              </div>

              {/* Bottom content */}
              <div className="absolute inset-x-0 bottom-0 p-4">
                <h3 className="font-black text-[21px] text-white tracking-tight leading-tight mb-1.5 drop-shadow-md">
                  {s.name}
                </h3>
                {/* Corporate tag */}
                <span className="inline-flex items-center gap-1 bg-amber-400/90 text-brand-onyx px-2 py-0.5 rounded-full text-[10px] font-bold mb-2 shadow-sm">
                  <Building2 className="w-3 h-3" />
                  {s.corp}
                </span>
                <p className="text-[12px] text-white/80 font-medium mb-3 leading-snug max-w-[230px]">
                  {s.description}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div className="flex -space-x-2.5">
                      {s.avatars.map((avatar, ai) => (
                        <img
                          key={ai}
                          src={avatar}
                          alt=""
                          draggable={false}
                          className="w-7 h-7 rounded-full object-cover border-2 border-white/90 shadow-sm pointer-events-none"
                        />
                      ))}
                    </div>
                    <span className="text-[11px] font-bold text-white/90">
                      {s.members} members
                    </span>
                  </div>
                  <button
                    onClick={() =>
                      onNavigate?.(
                        s.route,
                        s.route === "community"
                          ? {
                              name: s.name,
                              category: s.category.replace(
                                /^Because you love /i,
                                "",
                              ),
                              corp: s.corp,
                              members: s.members,
                              img: s.img,
                              avatars: s.avatars,
                            }
                          : undefined,
                      )
                    }
                    className="bg-brand-paper text-brand-ink hover:bg-white hover:text-black px-3.5 py-2 rounded-full text-[12px] font-bold flex items-center gap-1 shadow-md active:scale-95 transition-all"
                  >
                    {s.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Dots */}
      <div className="flex justify-center gap-2 mt-3">
        {SUGGESTIONS.map((_, i) => (
          <button
            key={i}
            onClick={() => setIndex(i)}
            className={`h-1.5 rounded-full transition-all ${
              index === i ? "w-4 bg-brand-primary" : "w-1.5 bg-brand-muted/30"
            }`}
          />
        ))}
      </div>
    </section>
  );
}
