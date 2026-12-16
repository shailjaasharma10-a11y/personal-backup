import { motion } from "motion/react";
import { useState } from "react";
import {
  ArrowLeft,
  Share2,
  Building2,
  Users,
  Check,
  Calendar,
  MapPin,
  ImagePlus,
  CalendarPlus,
} from "lucide-react";

export type CommunityDetail = {
  name: string;
  category?: string;
  corp?: string;
  members: number;
  img: string;
  avatars?: string[];
};

const DEFAULT_COMMUNITY: CommunityDetail = {
  name: "Tennis League",
  category: "Racquet Sports",
  corp: "Acme Corp",
  members: 487,
  img: "https://images.unsplash.com/photo-1622279457486-62dcc4a431d6?q=80&w=800&auto=format&fit=crop",
  avatars: [
    "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?q=80&w=80&auto=format&fit=crop",
    "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=80&auto=format&fit=crop",
  ],
};

const REACTIONS = [
  { key: "like", emoji: "👍" },
  { key: "love", emoji: "❤️" },
  { key: "celebrate", emoji: "🎉" },
  { key: "fire", emoji: "🔥" },
] as const;

type ReactionKey = (typeof REACTIONS)[number]["key"];

type Post = {
  id: string;
  author: string;
  seed: string;
  time: string;
  text: string;
  event?: { title: string; date: string; location: string };
  reactions: Record<ReactionKey, number>;
};

const cardGlass =
  "bg-brand-paper dark:bg-white/[0.06] dark:backdrop-blur-xl border border-brand-border dark:border-white/10";

function emptyReactions(): Record<ReactionKey, number> {
  return { like: 0, love: 0, celebrate: 0, fire: 0 };
}

export function CommunityView({
  onBack,
  community = DEFAULT_COMMUNITY,
}: {
  onBack: () => void;
  community?: CommunityDetail;
}) {
  const [draft, setDraft] = useState("");
  const [posts, setPosts] = useState<Post[]>([
    {
      id: "p1",
      author: "Sarah J.",
      seed: "Sarah",
      time: "2h ago",
      text: "Putting together a friendly doubles night this Friday. Spots are filling up — drop a 🎉 if you're in!",
      event: {
        title: "Friday Doubles Night",
        date: "Fri, 6:00 PM",
        location: "Downtown Arena",
      },
      reactions: { like: 12, love: 3, celebrate: 9, fire: 2 },
    },
    {
      id: "p2",
      author: "Mike C.",
      seed: "Mike",
      time: "Yesterday",
      text: "Great turnout at the morning session today. Welcome to all the new members who joined this week! 🙌",
      reactions: { like: 24, love: 7, celebrate: 5, fire: 0 },
    },
  ]);
  const [myReactions, setMyReactions] = useState<Record<string, ReactionKey | null>>(
    {},
  );

  const react = (postId: string, key: ReactionKey) => {
    const prev = myReactions[postId] ?? null;
    setPosts((list) =>
      list.map((p) => {
        if (p.id !== postId) return p;
        const reactions = { ...p.reactions };
        if (prev === key) {
          reactions[key] = Math.max(0, reactions[key] - 1);
        } else {
          if (prev) reactions[prev] = Math.max(0, reactions[prev] - 1);
          reactions[key] = reactions[key] + 1;
        }
        return { ...p, reactions };
      }),
    );
    setMyReactions((m) => ({ ...m, [postId]: prev === key ? null : key }));
  };

  const publish = () => {
    const text = draft.trim();
    if (!text) return;
    setPosts((list) => [
      {
        id: `p${Date.now()}`,
        author: "Andhika G.",
        seed: "Andhika",
        time: "Just now",
        text,
        reactions: emptyReactions(),
      },
      ...list,
    ]);
    setDraft("");
  };

  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      {/* Immersive banner */}
      <div className="relative h-[230px] w-full shrink-0">
        <img
          src={community.img}
          alt={community.name}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-surface via-black/40 to-black/30" />

        <div className="absolute top-6 left-0 right-0 px-5 flex justify-between items-center z-10">
          <button
            onClick={onBack}
            className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/20 active:scale-95 transition-transform"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button className="w-11 h-11 rounded-full bg-white/20 flex items-center justify-center text-white backdrop-blur-md border border-white/20 active:scale-95 transition-transform">
            <Share2 className="w-5 h-5" />
          </button>
        </div>

        <div className="absolute inset-x-0 bottom-0 p-5">
          <div className="flex items-center gap-2 mb-2">
            {community.category && (
              <span className="bg-white/20 backdrop-blur-md border border-white/25 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider text-white">
                {community.category}
              </span>
            )}
            {community.corp && (
              <span className="inline-flex items-center gap-1 bg-amber-400/90 text-brand-onyx px-2 py-1 rounded-full text-[10px] font-bold">
                <Building2 className="w-3 h-3" />
                {community.corp}
              </span>
            )}
          </div>
          <h1 className="text-[26px] font-black text-white tracking-tight leading-tight drop-shadow-md">
            {community.name}
          </h1>
        </div>
      </div>

      {/* Joined bar */}
      <div className="px-5 -mt-4 relative z-20">
        <div
          className={`${cardGlass} rounded-[22px] p-4 shadow-[0_8px_30px_rgb(0,0,0,0.10)] flex items-center justify-between`}
        >
          <div className="flex items-center gap-3">
            {community.avatars && (
              <div className="flex -space-x-2.5">
                {community.avatars.map((a, i) => (
                  <img
                    key={i}
                    src={a}
                    alt=""
                    className="w-8 h-8 rounded-full object-cover border-2 border-brand-paper shadow-sm"
                  />
                ))}
              </div>
            )}
            <div className="flex items-center gap-1.5 text-[13px] font-bold text-brand-ink">
              <Users className="w-4 h-4 text-brand-muted" />
              {community.members} members
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 bg-brand-primary text-white px-4 py-2 rounded-full text-[13px] font-bold shadow-sm">
            <Check className="w-4 h-4" /> Joined
          </span>
        </div>
      </div>

      {/* Composer — post updates & upcoming events (no DMs) */}
      <div className="px-5 mt-4">
        <div className={`${cardGlass} rounded-[22px] p-4 shadow-sm`}>
          <div className="flex items-start gap-3">
            <img
              src="https://api.dicebear.com/7.x/notionists/svg?seed=Andhika&backgroundColor=F2F5EF"
              alt="You"
              className="w-9 h-9 rounded-full border border-brand-border shrink-0"
            />
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              rows={2}
              placeholder="Share an update or an upcoming event…"
              className="flex-1 bg-transparent resize-none border-none outline-none text-[14px] font-medium text-brand-ink placeholder:text-brand-muted pt-1.5"
            />
          </div>
          <div className="flex items-center justify-between mt-3 pt-3 border-t border-brand-border">
            <div className="flex items-center gap-2 text-brand-muted">
              <button className="flex items-center gap-1.5 text-[12px] font-bold hover:text-brand-primary transition-colors">
                <CalendarPlus className="w-4 h-4" /> Event
              </button>
              <button className="flex items-center gap-1.5 text-[12px] font-bold hover:text-brand-primary transition-colors">
                <ImagePlus className="w-4 h-4" /> Photo
              </button>
            </div>
            <button
              onClick={publish}
              disabled={!draft.trim()}
              className="bg-brand-primary text-white px-4 py-2 rounded-full text-[13px] font-bold shadow-sm active:scale-95 transition-transform disabled:opacity-40"
            >
              Post
            </button>
          </div>
        </div>
      </div>

      {/* Feed */}
      <div className="px-5 mt-5 pb-10 space-y-4">
        <h3 className="text-[13px] font-black uppercase tracking-widest text-brand-muted px-1">
          Community Feed
        </h3>
        {posts.map((post) => (
          <motion.div
            key={post.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`${cardGlass} rounded-[22px] p-4 shadow-sm`}
          >
            <div className="flex items-center gap-3 mb-3">
              <img
                src={`https://api.dicebear.com/7.x/notionists/svg?seed=${post.seed}&backgroundColor=f3f0ff`}
                alt={post.author}
                className="w-10 h-10 rounded-full border border-brand-border"
              />
              <div className="flex-1 min-w-0">
                <p className="text-[14px] font-bold text-brand-ink leading-tight">
                  {post.author}
                </p>
                <p className="text-[11px] font-semibold text-brand-muted">
                  {post.time}
                </p>
              </div>
            </div>

            <p className="text-[14px] text-brand-ink font-medium leading-relaxed mb-3">
              {post.text}
            </p>

            {/* Attached upcoming event */}
            {post.event && (
              <div className="mb-3 rounded-[16px] border border-brand-border dark:border-white/10 bg-brand-surface dark:bg-white/[0.04] p-3 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-brand-primary-light flex items-center justify-center text-brand-primary shrink-0">
                  <Calendar className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-[13px] font-bold text-brand-ink truncate">
                    {post.event.title}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-brand-muted font-semibold">
                    <span>{post.event.date}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1 truncate">
                      <MapPin className="w-3 h-3" /> {post.event.location}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Reactions (react to posts — no messaging) */}
            <div className="flex items-center gap-2 flex-wrap">
              {REACTIONS.map((r) => {
                const active = myReactions[post.id] === r.key;
                const count = post.reactions[r.key];
                return (
                  <button
                    key={r.key}
                    onClick={() => react(post.id, r.key)}
                    className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-bold border transition-colors ${
                      active
                        ? "bg-brand-primary-light border-brand-primary text-brand-primary"
                        : "bg-brand-surface dark:bg-white/[0.04] border-brand-border dark:border-white/10 text-brand-muted hover:text-brand-ink"
                    }`}
                  >
                    <span className="text-[14px] leading-none">{r.emoji}</span>
                    {count > 0 && <span>{count}</span>}
                  </button>
                );
              })}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
