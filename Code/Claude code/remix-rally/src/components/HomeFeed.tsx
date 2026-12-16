import { motion } from "motion/react";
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
  Sun,
  Moon,
  Building2,
} from "lucide-react";
import { useState } from "react";
import { SuggestedHero } from "./SuggestedHero";
import { useTheme } from "../theme";
import { type EventDetail } from "./EventDetailView";
import { type CommunityDetail } from "./CommunityView";

export function HomeFeed({
  onNavigate,
}: {
  onNavigate?: (route: string, payload?: EventDetail | CommunityDetail) => void;
}) {
  const [hasUpcomingEvents, setHasUpcomingEvents] = useState(true);
  const { dark, toggleDark } = useTheme();

  const upcomingEvents: EventDetail[] = [
    {
      title: "Badminton Doubles",
      category: "Sports & Recreation",
      img: "https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&q=80&w=800",
      time: "Today, 6:00 PM",
      location: "Downtown Arena",
      host: "Sarah J.",
      hostSeed: "Sarah",
      spots: "2 of 4 left",
      level: "Intermediate",
      about:
        "Casual doubles after work — all intermediate players welcome. Rackets provided, just bring your shoes. Company covers the court fee.",
      going: 3,
      corp: "Engineering Dept",
      cta: "RSVP",
      icon: "🏸",
    },
    {
      title: "Quarterly Town Hall",
      category: "Company Social",
      img: "https://images.unsplash.com/photo-1511795409834-ef04bbd61622?auto=format&fit=crop&q=80&w=800",
      time: "Fri, 4:00 PM",
      location: "HQ Auditorium",
      host: "People & Culture",
      hostSeed: "Culture",
      spots: "Open to all",
      level: "Everyone",
      about:
        "Company-wide town hall followed by networking drinks. Hear the latest product and culture updates, then meet teammates across departments.",
      going: 128,
      corp: "People & Culture",
      cta: "Add to Calendar",
      icon: "🎤",
    },
  ];

  const communities = [
    {
      name: "Morning Runners",
      category: "Sports",
      corp: "Acme Corp",
      members: 210,
      img: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?q=80&w=600&auto=format&fit=crop",
      avatars: [
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Photography Club",
      category: "Creative",
      corp: "Acme Corp",
      members: 124,
      img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=600&auto=format&fit=crop",
      avatars: [
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1487412720507-e7ab37603c6f?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=80&auto=format&fit=crop",
      ],
    },
    {
      name: "Board Games HQ",
      category: "Social",
      corp: "Acme Corp",
      members: 65,
      img: "https://images.unsplash.com/photo-1610890716171-6b1bb98ffaed?q=80&w=600&auto=format&fit=crop",
      avatars: [
        "https://images.unsplash.com/photo-1502685104226-ee32379fefbe?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1463453091185-61582044d556?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1488161628813-04466f872be2?q=80&w=80&auto=format&fit=crop",
        "https://images.unsplash.com/photo-1531123897727-8f129e1688ce?q=80&w=80&auto=format&fit=crop",
      ],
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
      corp: "Engineering Dept",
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
      corp: "People & Culture",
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
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32 bg-gradient-to-b from-brand-primary/25 via-brand-surface to-brand-surface">
      <div className="px-6 pt-12 pb-6">
        <div className="flex justify-between items-center mb-1">
          <h2 className="text-[28px] font-black text-brand-ink tracking-tighter leading-none">
            Welcome back!
          </h2>
          <div className="flex items-center gap-2.5">
            {/* Dev Toggle */}
            <button
              onClick={() => setHasUpcomingEvents(!hasUpcomingEvents)}
              className="px-3 py-1 bg-brand-surface rounded-full text-[10px] font-bold text-brand-muted border border-brand-border active:scale-95 transition-transform"
            >
              Toggle Events
            </button>
            {/* Dark Mode Toggle */}
            <button
              onClick={toggleDark}
              aria-label="Toggle dark mode"
              className="w-9 h-9 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center text-brand-ink active:scale-95 transition-transform"
            >
              {dark ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>
            <div
              className="w-10 h-10 rounded-full bg-brand-surface overflow-hidden border-2 border-brand-paper shadow-sm flex-shrink-0"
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
          Find your next game, Andhika.
        </p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-8"
      >
            {/* Suggested for you — swipeable hero based on interests */}
            <SuggestedHero onNavigate={onNavigate} />

            {/* Upcoming Events — sports & beyond */}
            {hasUpcomingEvents && (
              <section className="px-6">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight mb-4">
                  Upcoming Events
                </h4>
                <div className="space-y-3">
                  {upcomingEvents.map((ev, i) => (
                    <div
                      key={i}
                      onClick={() => onNavigate?.("event_detail", ev)}
                      className="bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl rounded-[20px] p-4 border border-brand-border dark:border-white/10 active:scale-[0.98] transition-transform cursor-pointer relative overflow-hidden shadow-sm flex items-center gap-4"
                    >
                      <div className="w-12 h-12 bg-brand-surface dark:bg-white/10 rounded-xl flex items-center justify-center text-2xl shadow-sm border border-brand-border dark:border-white/10 shrink-0">
                        {ev.icon ?? "📅"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-[15px] text-brand-ink mb-0.5 truncate">
                          {ev.title}
                        </h3>
                        <div className="flex items-center gap-2 text-[12px] text-brand-muted font-medium mb-1.5">
                          <span className="flex items-center gap-1 shrink-0">
                            <Clock className="w-3.5 h-3.5" />{" "}
                            {ev.time.split(",").slice(-1)[0].trim()}
                          </span>
                          <span className="shrink-0">•</span>
                          <span className="flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 shrink-0" />{" "}
                            <span className="truncate">{ev.location}</span>
                          </span>
                        </div>
                        <span className="inline-flex items-center bg-brand-primary-light text-brand-primary px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wide">
                          {ev.category}
                        </span>
                      </div>
                      <ChevronRight className="w-5 h-5 text-brand-muted shrink-0" />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* Joined Communities */}
            <section>
              <div className="flex justify-between items-end mb-4 px-6">
                <h4 className="font-bold text-brand-ink text-[17px] tracking-tight">
                  Joined Communities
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
                    onClick={() =>
                      onNavigate?.("community", {
                        name: community.name,
                        category: community.category,
                        corp: community.corp,
                        members: community.members,
                        img: community.img,
                        avatars: community.avatars,
                      })
                    }
                    className="w-[260px] h-[180px] shrink-0 snap-center rounded-[24px] shadow-lg overflow-hidden relative active:scale-[0.98] transition-transform cursor-pointer"
                  >
                    <img
                      src={community.img}
                      className="absolute inset-0 w-full h-full object-cover"
                      alt={community.name}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />

                    {/* Category pill */}
                    <div className="absolute top-3 left-3 bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
                      {community.category}
                    </div>
                    {/* Corporate tag */}
                    <div className="absolute top-3 right-3 bg-amber-400/90 text-brand-onyx px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 shadow-sm">
                      <Building2 className="w-3 h-3" />
                      {community.corp}
                    </div>

                    {/* Bottom content */}
                    <div className="absolute inset-x-0 bottom-0 p-4">
                      <h4 className="font-black text-[18px] text-white tracking-tight leading-tight mb-2.5 drop-shadow-md">
                        {community.name}
                      </h4>
                      <div className="flex items-center gap-2.5">
                        <div className="flex -space-x-2.5">
                          {community.avatars.map((avatar, ai) => (
                            <img
                              key={ai}
                              src={avatar}
                              alt=""
                              className="w-7 h-7 rounded-full object-cover border-2 border-white/90 shadow-sm"
                            />
                          ))}
                        </div>
                        <span className="text-[12px] font-bold text-white/90">
                          {community.members} members
                        </span>
                      </div>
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
                    onClick={() =>
                      onNavigate?.("event_detail", {
                        title: activity.title,
                        category:
                          activity.category === "Sports"
                            ? "Sports & Recreation"
                            : activity.category,
                        img: activity.img,
                        time: activity.time,
                        location: activity.location,
                        host: activity.host,
                        hostSeed: activity.host.split(" ")[0],
                        spots: `${activity.max - activity.joined} of ${activity.max} left`,
                        level: activity.level,
                        about: `Join ${activity.title}, hosted by ${activity.corp}. ${
                          activity.price === "Free"
                            ? "Free to attend — just bring yourself."
                            : "Your company covers the cost."
                        }`,
                        going: activity.joined,
                        corp: activity.corp,
                        cta: "RSVP",
                      })
                    }
                    className="bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl rounded-[20px] border border-brand-border dark:border-white/10 shadow-sm overflow-hidden active:scale-[0.98] transition-transform cursor-pointer flex items-center p-3 gap-4"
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

                      <div className="flex items-center gap-3 text-[11px] text-brand-muted font-semibold mb-2">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />{" "}
                          {activity.time.split(",")[0]}
                        </span>
                        <span className="flex items-center gap-1 truncate">
                          <MapPin className="w-3 h-3" /> {activity.location}
                        </span>
                      </div>

                      {/* Corporate tag */}
                      <div className="mb-3">
                        <span className="inline-flex items-center gap-1 bg-brand-primary-light text-brand-primary px-2 py-0.5 rounded-md text-[10px] font-bold">
                          <Building2 className="w-3 h-3" />
                          {activity.corp}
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
                    className="bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl rounded-2xl border border-brand-border dark:border-white/10 p-3 flex items-center gap-3 cursor-pointer active:scale-95 transition-transform"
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
                    className="flex items-center gap-3 bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl p-3 rounded-[16px] border border-brand-border dark:border-white/10 shadow-sm"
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
    </div>
  );
}
