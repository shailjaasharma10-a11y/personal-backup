import { motion, AnimatePresence } from "motion/react";
import {
  Calendar,
  MapPin,
  ChevronRight,
  Users,
  Clock,
  Shield,
  Plus,
  Trophy,
  ArrowRight,
  TrendingUp,
  Medal,
  Dumbbell,
  HeartPulse,
  Coffee,
  Palette,
} from "lucide-react";
import { useState } from "react";

export function HomeFeed({
  onNavigate,
}: {
  onNavigate?: (route: string) => void;
}) {
  const [isReturning, setIsReturning] = useState(false);
  const [hasUpcomingEvents, setHasUpcomingEvents] = useState(true);

  const [activeEventIndex, setActiveEventIndex] = useState(0);

  const featuredEvents = [
    {
      title: "Company Stepathon",
      description: "Step up for your team! 100k step challenge this month.",
      date: "Jun 1 - 30",
      joined: "542+",
      img: "https://images.unsplash.com/photo-1552674605-db6ffd4facb5?auto=format&fit=crop&q=80&w=800",
      label: "Featured Challenge",
    },
    {
      title: "Wellness Retreat",
      description: "A full day of mindfulness, yoga, and healthy living.",
      date: "Sep 2",
      joined: "120+",
      img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&q=80&w=800",
      label: "Wellness",
    },
    {
      title: "Quarterly Hackathon",
      description: "Build something amazing in 48 hours. Prizes to be won!",
      date: "Oct 10 - 12",
      joined: "80+",
      img: "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&q=80&w=800",
      label: "Hackathon",
    },
  ];

  const quickActions = [
    {
      name: "Sports",
      icon: <Dumbbell className="w-8 h-8" />,
      color: "bg-[#FFF4E5] text-[#A67C52]",
      border: "border-[#FFE1B5]",
    },
    {
      name: "Wellness",
      icon: <HeartPulse className="w-8 h-8" />,
      color: "bg-[#E8F3F1] text-[#2D5A42]",
      border: "border-[#CDE5E0]",
    },
    {
      name: "Social",
      icon: <Coffee className="w-8 h-8" />,
      color: "bg-[#F3F0FF] text-[#6B4EFE]",
      border: "border-[#E9E4FF]",
    },
    {
      name: "Creative",
      icon: <Palette className="w-8 h-8" />,
      color: "bg-[#FFE8E8] text-[#D84C4C]",
      border: "border-[#FFCACA]",
    },
  ];

  const communities = [
    {
      name: "Photography Club",
      type: "Creative • 124 members",
      location: "HQ Campus",
      img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Morning Runners",
      type: "Sports • 210 members",
      location: "Downtown",
      img: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Board Games HQ",
      type: "Social • 65 members",
      location: "Cafeteria",
      img: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffaed?q=80&w=400&auto=format&fit=crop",
    },
  ];

  const activities = [
    {
      title: "After-work Badminton",
      category: "Sports",
      time: "Today, 6:00 PM",
      location: "Downtown Arena",
      joined: 2,
      max: 4,
      level: "Intermediate",
      price: "Company Paid",
      host: "Sarah J.",
      img: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?q=80&w=400&auto=format&fit=crop",
    },
    {
      title: "Canvas & Coffee",
      category: "Creative",
      time: "Tomorrow, 10:00 AM",
      location: "HQ Rooftop Cafe",
      joined: 8,
      max: 12,
      level: "All Levels",
      price: "Free",
      host: "Mike C.",
      img: "https://images.unsplash.com/photo-1460661419201-fd4cecdf8a8b?q=80&w=400&auto=format&fit=crop",
    },
  ];

  const trendingClubs = [
    {
      name: "Engineering Tennis",
      members: 24,
      type: "Invite Only",
      img: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=400&auto=format&fit=crop",
    },
    {
      name: "Plant Lovers",
      members: 112,
      type: "Public",
      img: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?q=80&w=400&auto=format&fit=crop",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
      <div className="px-6 pt-12 pb-6">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-[28px] font-black text-brand-ink tracking-tighter leading-none">
            {isReturning ? "Welcome back!" : "Welcome, Andhika!"}
          </h2>
          <div className="flex items-center gap-3">
            {/* Dev Toggle */}
            <button
              onClick={() => setHasUpcomingEvents(!hasUpcomingEvents)}
              className="px-3 py-1 bg-brand-surface rounded-full text-[10px] font-bold text-brand-muted border border-brand-border active:scale-95 transition-transform"
            >
              Toggle Events
            </button>
            <div
              onClick={() => setIsReturning(!isReturning)}
              className="w-10 h-10 rounded-full bg-brand-surface overflow-hidden border-2 border-white shadow-sm flex-shrink-0 cursor-pointer active:scale-95 transition-transform"
            >
              <img
                src="https://api.dicebear.com/7.x/notionists/svg?seed=Andhika"
                className="w-full h-full"
                alt="Profile"
              />
            </div>
          </div>
        </div>
        <p className="text-[14px] text-brand-muted font-medium">
          {isReturning
            ? "Find your next game, Andhika."
            : "Let's get you started on your wellness journey."}
        </p>
      </div>

      <AnimatePresence mode="wait">
        {!isReturning ? (
          <motion.div
            key="new-user"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Next Steps for New User */}
            <section className="px-6">
              <h4 className="font-bold text-brand-ink text-[17px] tracking-tight mb-4">
                Quick Start
              </h4>
              <div className="grid grid-cols-2 gap-4">
                <div
                  onClick={() => onNavigate?.("clubs")}
                  className="bg-white rounded-[24px] p-4 border border-brand-border shadow-sm flex flex-col justify-between h-[140px] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#E8F3F1] text-[#2D5A42] flex items-center justify-center">
                    <Users className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-[15px] text-brand-ink mb-0.5">
                      Join a Club
                    </h5>
                    <p className="text-[12px] text-brand-muted font-medium">
                      Find your people
                    </p>
                  </div>
                </div>
                <div
                  onClick={() => onNavigate?.("book_court")}
                  className="bg-white rounded-[24px] p-4 border border-brand-border shadow-sm flex flex-col justify-between h-[140px] active:scale-[0.98] transition-transform cursor-pointer"
                >
                  <div className="w-12 h-12 rounded-full bg-[#F3F0FF] text-[#6B4EFE] flex items-center justify-center">
                    <Calendar className="w-6 h-6" />
                  </div>
                  <div>
                    <h5 className="font-bold text-[15px] text-brand-ink mb-0.5">
                      Book Court
                    </h5>
                    <p className="text-[12px] text-brand-muted font-medium">
                      Schedule a match
                    </p>
                  </div>
                </div>
              </div>
            </section>

            {/* Featured Challenge */}
            <section className="px-6">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                    Company Challenge
                  </h4>
                  <p className="text-[13px] text-brand-muted font-medium mt-0.5">
                    Active right now
                  </p>
                </div>
              </div>

              <div className="bg-[#1A3628] rounded-[28px] p-6 text-white shadow-xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-40 h-40 bg-[#2D5A42] rounded-full blur-3xl opacity-50 transform translate-x-1/2 -translate-y-1/2"></div>

                <div className="flex justify-between items-start mb-8 relative z-10">
                  <div>
                    <span className="inline-block px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-[10px] font-bold tracking-widest text-white/90 uppercase mb-4 border border-white/10">
                      Starts in 2 days
                    </span>
                    <h3 className="text-[26px] font-black leading-tight tracking-tight mb-1">
                      Q3 Stepathon
                    </h3>
                    <p className="text-white/70 text-sm font-medium flex items-center gap-1.5">
                      <Users className="w-4 h-4" /> Join 245 colleagues
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-[#A8D380] rounded-2xl flex items-center justify-center shadow-lg transform rotate-3">
                    <Trophy className="w-6 h-6 text-[#1A3628]" />
                  </div>
                </div>

                <button
                  onClick={() => onNavigate?.("challenge")}
                  className="w-full py-4 bg-white text-[#1A3628] font-bold text-[15px] rounded-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-2"
                >
                  Join Challenge <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </section>

            {/* Curated Interests */}
            <section>
              <div className="flex justify-between items-end mb-4 px-6">
                <div>
                  <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                    Based on your interests
                  </h4>
                  <p className="text-[13px] text-brand-muted font-medium mt-0.5">
                    Tennis & Photography
                  </p>
                </div>
              </div>

              <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 snap-x pb-4">
                {[
                  {
                    title: "Weekend Photowalk",
                    img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop",
                    tag: "Club Event",
                    time: "Sun, 6:00 AM",
                  },
                  {
                    title: "Beginner Tennis",
                    img: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=400&auto=format&fit=crop",
                    tag: "Session",
                    time: "Tomorrow, 5 PM",
                  },
                ].map((group, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate?.("clubs")}
                    className="w-[220px] shrink-0 snap-center bg-white rounded-[24px] border border-brand-border shadow-sm overflow-hidden active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="h-32 bg-brand-primary-light w-full relative">
                      <img
                        src={group.img}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-3 left-3 bg-white/90 backdrop-blur-sm px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider text-brand-ink">
                        {group.tag}
                      </div>
                    </div>
                    <div className="p-4">
                      <h4 className="font-bold text-[15px] text-brand-ink mb-2 truncate">
                        {group.title}
                      </h4>
                      <div className="flex items-center justify-between text-[12px] font-semibold">
                        <span className="flex items-center gap-1.5 text-brand-muted">
                          <Calendar className="w-3.5 h-3.5" /> {group.time}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        ) : (
          <motion.div
            key="returning-user"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="space-y-8"
          >
            {/* Featured Event / Challenge Spotlight */}
            {hasUpcomingEvents && (
              <section>
                <div
                  className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory px-6 gap-4 pb-2"
                  onScroll={(e) => {
                    const container = e.currentTarget;
                    const scrollPosition = container.scrollLeft;
                    const itemWidth = (container.children[0] as HTMLElement)
                      .offsetWidth;
                    const newIndex = Math.round(
                      scrollPosition / (itemWidth + 16),
                    );
                    setActiveEventIndex(newIndex);
                  }}
                >
                  {featuredEvents.map((event, index) => (
                    <div
                      key={index}
                      onClick={() =>
                        onNavigate?.(index === 0 ? "stepathon" : "challenge")
                      }
                      className="bg-brand-ink text-white p-5 relative overflow-hidden shadow-md active:scale-[0.98] transition-transform cursor-pointer min-h-[190px] flex flex-col justify-end w-[85vw] max-w-[340px] snap-center shrink-0 rounded-[24px]"
                    >
                      <img
                        src={event.img}
                        alt={event.title}
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1A1C1E]/95 via-[#1A1C1E]/60 to-transparent z-10" />

                      <div className="relative z-20 mt-auto pt-10">
                        <div className="inline-block bg-white/20 backdrop-blur-md text-white border border-white/20 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider mb-2">
                          {event.label}
                        </div>
                        <h3 className="text-[22px] font-black leading-tight mb-2 text-white drop-shadow-md">
                          {event.title}
                        </h3>
                        <p className="text-[13px] text-white/90 font-medium mb-3.5 max-w-[250px] leading-snug drop-shadow-sm">
                          {event.description}
                        </p>
                        <div className="flex items-center gap-2 text-[12px] font-bold text-white">
                          <span className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md border border-white/10 px-2.5 py-1.5 rounded-lg">
                            <Calendar className="w-3.5 h-3.5" /> {event.date}
                          </span>
                          <span className="flex items-center gap-1.5 bg-black/30 backdrop-blur-md border border-white/10 px-2.5 py-1.5 rounded-lg">
                            <Users className="w-3.5 h-3.5" /> {event.joined}{" "}
                            joined
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
                {/* Dots Indicator */}
                <div className="flex justify-center gap-2 mt-3">
                  {featuredEvents.map((_, i) => (
                    <div
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        activeEventIndex === i
                          ? "w-4 bg-brand-primary"
                          : "w-1.5 bg-brand-muted/30"
                      }`}
                    />
                  ))}
                </div>
              </section>
            )}

            {/* Upcoming Game */}
            {hasUpcomingEvents && (
              <section className="px-6">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight mb-4">
                  Upcoming Game
                </h4>
                <div
                  onClick={() => onNavigate?.("event_detail")}
                  className="bg-white rounded-[20px] p-4 border border-brand-border active:scale-[0.98] transition-transform cursor-pointer relative overflow-hidden shadow-sm flex items-center gap-4"
                >
                  <div className="w-12 h-12 bg-brand-surface rounded-xl flex items-center justify-center text-2xl shadow-sm border border-brand-border shrink-0">
                    🏸
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-[15px] text-brand-ink mb-0.5 truncate">
                      Badminton Doubles
                    </h3>
                    <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium">
                      <span className="flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5" /> 6:00 PM
                      </span>
                      <span className="shrink-0">•</span>
                      <span className="flex items-center gap-1 truncate">
                        <MapPin className="w-3.5 h-3.5 shrink-0" />{" "}
                        <span className="truncate">Downtown Arena</span>
                      </span>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-brand-muted shrink-0" />
                </div>
              </section>
            )}

            {/* Quick Actions */}
            <section>
              <div className="flex justify-between items-end mb-4 px-6">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  Quick Actions
                </h4>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 pb-2">
                {quickActions.map((action, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate?.("book_court")}
                    className="flex flex-col items-center gap-2 cursor-pointer active:scale-95 transition-transform shrink-0"
                  >
                    <div
                      className={`w-16 h-16 rounded-2xl flex items-center justify-center text-3xl ${action.color} border ${action.border} shadow-sm`}
                    >
                      {action.icon}
                    </div>
                    <span className="text-[12px] font-bold text-brand-ink">
                      {action.name}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Your Communities */}
            <section>
              <div className="flex justify-between items-end mb-4 px-6">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  Your Communities
                </h4>
                <button
                  onClick={() => onNavigate?.("clubs")}
                  className="text-[12px] font-bold text-brand-primary"
                >
                  View All
                </button>
              </div>
              <div className="flex gap-4 overflow-x-auto no-scrollbar px-6 snap-x pb-4">
                {communities.map((community, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate?.("clubs")}
                    className="w-[240px] shrink-0 snap-center bg-white rounded-[20px] border border-brand-border shadow-sm overflow-hidden active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <div className="h-28 w-full relative">
                      <img
                        src={community.img}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm px-2 py-1 rounded-md text-[10px] font-bold text-brand-ink flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {community.location}
                      </div>
                    </div>
                    <div className="p-3">
                      <h4 className="font-bold text-[14px] text-brand-ink mb-0.5 truncate">
                        {community.name}
                      </h4>
                      <p className="text-[11px] font-semibold text-brand-muted truncate">
                        {community.type}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* What's Happening Around You */}
            <section className="px-6">
              <div className="flex justify-between items-end mb-4">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  What's happening around you
                </h4>
                <button
                  onClick={() => onNavigate?.("book_court")}
                  className="text-[12px] font-bold text-brand-primary"
                >
                  Filter
                </button>
              </div>
              <div className="space-y-4">
                {activities.map((activity, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate?.("book_court")}
                    className="bg-white rounded-[20px] border border-brand-border shadow-sm overflow-hidden active:scale-[0.98] transition-transform cursor-pointer flex items-center p-3 gap-4"
                  >
                    <div className="h-24 w-24 rounded-xl relative overflow-hidden shrink-0">
                      <img
                        src={activity.img}
                        className="w-full h-full object-cover"
                        alt={activity.title}
                      />
                      <div className="absolute top-1.5 left-1.5 bg-white/90 backdrop-blur-sm px-1.5 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider text-brand-ink">
                        {activity.category}
                      </div>
                    </div>

                    <div className="flex-1 min-w-0 py-1">
                      <div className="flex justify-between items-start mb-1">
                        <h3 className="font-bold text-[15px] text-brand-ink truncate pr-2">
                          {activity.title}
                        </h3>
                        <span className="bg-brand-primary-light text-brand-primary text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-md shrink-0">
                          {activity.price === "Company Paid"
                            ? "Paid"
                            : activity.price}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 text-[11px] text-brand-muted font-semibold mb-3">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{" "}
                          {activity.time.split(",")[0]}
                        </span>
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3" /> {activity.location}
                        </span>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3 text-[11px] font-bold text-brand-ink">
                          <span className="flex items-center gap-1">
                            <Users className="w-3 h-3 text-brand-muted" />{" "}
                            {activity.joined}/{activity.max}
                          </span>
                          <span className="flex items-center gap-1">
                            <Shield className="w-3 h-3 text-brand-muted" />{" "}
                            {activity.level === "Intermediate"
                              ? "Int."
                              : activity.level}
                          </span>
                        </div>
                        <button className="bg-brand-primary text-white px-3 py-1.5 rounded-lg text-[11px] font-bold shadow-sm">
                          Join
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* Browse All Activities */}
            <section className="px-6">
              <div className="flex justify-between items-end mb-4">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  Browse All Activities
                </h4>
              </div>
              <div className="grid grid-cols-2 gap-3">
                {[
                  {
                    name: "Tournaments",
                    icon: "🏆",
                    bg: "bg-brand-primary-light",
                    text: "text-brand-primary",
                  },
                  {
                    name: "Drop-in Games",
                    icon: "🏸",
                    bg: "bg-[#E8F3F1]",
                    text: "text-[#2D5A42]",
                  },
                  {
                    name: "Classes",
                    icon: "🧘",
                    bg: "bg-[#FFF4E5]",
                    text: "text-[#A67C52]",
                  },
                  {
                    name: "Socials",
                    icon: "🎉",
                    bg: "bg-[#F3F0FF]",
                    text: "text-[#6B4EFE]",
                  },
                ].map((item, i) => (
                  <div
                    key={i}
                    onClick={() => onNavigate?.("book_court")}
                    className="bg-white rounded-2xl border border-brand-border p-3 flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
                  >
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl ${item.bg} ${item.text} shrink-0`}
                    >
                      {item.icon}
                    </div>
                    <span className="font-bold text-[13px] text-brand-ink leading-tight">
                      {item.name}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Peer Activity Feed */}
            <section className="px-6">
              <div className="flex justify-between items-end mb-4">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  Activity Feed
                </h4>
              </div>
              <div className="space-y-3 pb-4">
                {[
                  {
                    user: "Alex M.",
                    action: "joined",
                    event: "Canvas & Coffee",
                    time: "2h ago",
                    avatar:
                      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop",
                  },
                  {
                    user: "Sarah J.",
                    action: "created",
                    event: "Morning Tennis Singles",
                    time: "4h ago",
                    avatar:
                      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=100&auto=format&fit=crop",
                  },
                  {
                    user: "Engineering Team",
                    action: "won",
                    event: "Badminton Tournament",
                    time: "1d ago",
                    avatar:
                      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?q=80&w=100&auto=format&fit=crop",
                  },
                ].map((feed, i) => (
                  <div
                    key={i}
                    className="flex items-center gap-3 bg-white p-3 rounded-[16px] border border-brand-border shadow-sm"
                  >
                    <img
                      src={feed.avatar}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-[13px] text-brand-ink font-medium leading-tight">
                        <span className="font-bold">{feed.user}</span>{" "}
                        {feed.action}{" "}
                        <span className="font-bold text-brand-primary">
                          {feed.event}
                        </span>
                      </p>
                      <span className="text-[11px] text-brand-muted font-semibold mt-0.5 block">
                        {feed.time}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
