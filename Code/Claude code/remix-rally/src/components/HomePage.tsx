import React, { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Header } from "./Header";
import { WelcomeCard } from "./WelcomeCard";
import { Carousel } from "./Carousel";
import { ChallengeCard, type Challenge } from "./ChallengeCard";
import { EventCard, type Event } from "./EventCard";
import { CommunityCard, type Community } from "./CommunityCard";
import { ChampionCard, type Champion } from "./ChampionCard";
import { SuggestedCommunityCard, type SuggestedCommunity } from "./SuggestedCommunityCard";
import { PostCard, type Post } from "./PostCard";
import { FeedToggle } from "./FeedToggle";

/* ============ Mock Data ============ */

const MOCK_CHALLENGES: Challenge[] = [
  {
    id: "ch-1",
    name: "Fitness Sprint 30",
    sport: "Fitness",
    daysRemaining: 15,
    totalDays: 30,
    participantCount: 234,
    userRank: 12,
    progress: 15,
  },
  {
    id: "ch-2",
    name: "Tennis Rally Challenge",
    sport: "Tennis",
    daysRemaining: 8,
    totalDays: 14,
    participantCount: 127,
    userRank: 5,
    progress: 10,
  },
  {
    id: "ch-3",
    name: "Cycling Tour",
    sport: "Cycling",
    daysRemaining: 22,
    totalDays: 30,
    participantCount: 89,
    userRank: 3,
    progress: 8,
  },
  {
    id: "ch-4",
    name: "Yoga Stretch",
    sport: "Yoga",
    daysRemaining: 5,
    totalDays: 10,
    participantCount: 156,
    userRank: 28,
    progress: 5,
  },
];

const MOCK_EVENTS: Event[] = [
  {
    id: "ev-1",
    title: "Tennis @ Pune Courts",
    date: "2026-07-10",
    time: "18:30",
    location: "Pune Courts",
    spotsTotal: 10,
    spotsFilled: 8,
    organizer: "Rahul Sharma",
    sport: "Tennis",
    difficulty: "Intermediate",
    rsvpd: true,
  },
  {
    id: "ev-2",
    title: "Morning Yoga Session",
    date: "2026-07-08",
    time: "07:00",
    location: "Acme Corp Rooftop",
    spotsTotal: 20,
    spotsFilled: 18,
    organizer: "Priya Singh",
    sport: "Yoga",
    difficulty: "Beginner",
    rsvpd: false,
  },
  {
    id: "ev-3",
    title: "Cycling Trail Ride",
    date: "2026-07-12",
    time: "06:30",
    location: "Baner to Khadakwasla",
    spotsTotal: 15,
    spotsFilled: 6,
    organizer: "Arjun Patel",
    sport: "Cycling",
    difficulty: "Advanced",
    rsvpd: false,
  },
];

const MOCK_COMMUNITIES: Community[] = [
  { id: "c-1", name: "Tennis", memberCount: 342, eventsPerMonth: 23, joined: true },
  { id: "c-2", name: "Fitness", memberCount: 521, eventsPerMonth: 18, joined: true },
  { id: "c-3", name: "Yoga", memberCount: 198, eventsPerMonth: 12, joined: true },
  { id: "c-4", name: "Cycling", memberCount: 267, eventsPerMonth: 15, joined: false },
  { id: "c-5", name: "Running", memberCount: 156, eventsPerMonth: 20, joined: false },
  { id: "c-6", name: "Swimming", memberCount: 89, eventsPerMonth: 8, joined: false },
  { id: "c-7", name: "Badminton", memberCount: 203, eventsPerMonth: 14, joined: false },
  { id: "c-8", name: "Basketball", memberCount: 412, eventsPerMonth: 25, joined: false },
];

const MOCK_CHAMPIONS: Champion[] = [
  { id: "ch-1", name: "Rahul Sharma", sport: "Tennis", rank: 1, wins: 45, tournaments: 8, followed: false },
  { id: "ch-2", name: "Priya Singh", sport: "Yoga", rank: 2, wins: 32, tournaments: 12, followed: true },
  { id: "ch-3", name: "Arjun Patel", sport: "Cycling", rank: 3, wins: 28, tournaments: 6, followed: false },
  { id: "ch-4", name: "Meera Gupta", sport: "Fitness", rank: 4, wins: 38, tournaments: 9, followed: false },
  { id: "ch-5", name: "Vikram Rao", sport: "Running", rank: 5, wins: 21, tournaments: 5, followed: false },
];

const MOCK_SUGGESTED: SuggestedCommunity[] = [
  { id: "s-1", name: "Badminton Enthusiasts", memberCount: 203, reason: "Based on your interests" },
  { id: "s-2", name: "Weekend Hikers", memberCount: 412, reason: "Popular in your org" },
  { id: "s-3", name: "Table Tennis Pro", memberCount: 156, reason: "Trending now" },
  { id: "s-4", name: "Swimming Masters", memberCount: 89, reason: "Similar to Tennis" },
];

const MOCK_POSTS: Post[] = [
  {
    id: "p-1",
    author: { name: "Rahul Sharma", company: "Acme Corp" },
    timestamp: new Date(Date.now() - 2 * 60000).toISOString(), // 2 min ago
    content: "Just won a match at MG Courts! 🎾 Feeling great! #Tennis #Victory",
    likes: 34,
    comments: 8,
    shares: 3,
    liked: false,
    type: "achievement",
  },
  {
    id: "p-2",
    author: { name: "Priya Singh", company: "Acme Corp" },
    timestamp: new Date(Date.now() - 30 * 60000).toISOString(), // 30 min ago
    content: "Morning yoga session was amazing. Hope to see more people joining us! 🧘‍♀️ #Wellness",
    likes: 52,
    comments: 12,
    shares: 5,
    liked: true,
    type: "event",
  },
  {
    id: "p-3",
    author: { name: "Arjun Patel", company: "Tech Solutions" },
    timestamp: new Date(Date.now() - 90 * 60000).toISOString(), // 90 min ago
    content: "Who's interested in a cycling trail ride this weekend? Let's explore Baner-Khadakwasla route!",
    likes: 28,
    comments: 15,
    shares: 2,
    liked: false,
    type: "discussion",
  },
];

/* ============ HomePage Component ============ */

export function HomePage({
  onNavigate,
}: {
  onNavigate?: (route: string, data?: { id: string }) => void;
}) {
  const [feedType, setFeedType] = useState<"myOrg" | "global">(() => {
    if (typeof window !== "undefined") {
      return (localStorage.getItem("feedType") as "myOrg" | "global") || "myOrg";
    }
    return "myOrg";
  });
  const [posts, setPosts] = useState<Post[]>(MOCK_POSTS);
  const [postsLoading, setPostsLoading] = useState(false);
  const [events, setEvents] = useState<Event[]>(MOCK_EVENTS);
  const [champions, setChampions] = useState<Champion[]>(MOCK_CHAMPIONS);
  const [suggested, setSuggested] = useState<SuggestedCommunity[]>(MOCK_SUGGESTED);
  const [communities, setCommunities] = useState<Community[]>(MOCK_COMMUNITIES);
  const [toast, setToast] = useState<string | null>(null);
  const feedRef = useRef<HTMLDivElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Transient snackbar feedback
  const showToast = (message: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  };

  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Like/unlike a post and adjust the count
  const handleLike = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId
          ? { ...p, liked: !p.liked, likes: p.liked ? p.likes - 1 : p.likes + 1 }
          : p,
      ),
    );
  };

  // Share a post
  const handleShare = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, shares: p.shares + 1 } : p)),
    );
    showToast("Post shared to your feed");
  };

  // Comment on a post
  const handleComment = (postId: string) => {
    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, comments: p.comments + 1 } : p,
      ),
    );
    showToast("Comment added");
  };

  // Follow/unfollow a corporate champion
  const handleFollow = (champion: Champion) => {
    setChampions((prev) =>
      prev.map((c) =>
        c.id === champion.id ? { ...c, followed: !c.followed } : c,
      ),
    );
    showToast(
      champion.followed
        ? `Unfollowed ${champion.name}`
        : `Following ${champion.name}`,
    );
  };

  // Challenge a champion to a match
  const handleChallenge = (champion: Champion) => {
    showToast(`Challenge sent to ${champion.name}!`);
  };

  // Join a suggested community — move it into "Your Communities"
  const handleJoinSuggested = (community: SuggestedCommunity) => {
    setSuggested((prev) => prev.filter((c) => c.id !== community.id));
    setCommunities((prev) => [
      ...prev,
      {
        id: community.id,
        name: community.name,
        memberCount: community.memberCount + 1,
        eventsPerMonth: 0,
        joined: true,
      },
    ]);
    showToast(`Joined ${community.name}!`);
  };

  // Cancel an event RSVP and free the spot
  const handleCancelRsvp = (event: Event) => {
    setEvents((prev) =>
      prev.map((e) =>
        e.id === event.id
          ? { ...e, rsvpd: false, spotsFilled: Math.max(0, e.spotsFilled - 1) }
          : e,
      ),
    );
    showToast("RSVP cancelled");
  };

  // Persist feed toggle to localStorage
  const handleFeedToggle = (tab: "myOrg" | "global") => {
    setFeedType(tab);
    localStorage.setItem("feedType", tab);
    setPostsLoading(true);
    // Simulate API call
    setTimeout(() => {
      setPosts(MOCK_POSTS.slice(0, feedType === "myOrg" ? 2 : 3));
      setPostsLoading(false);
    }, 300);
  };

  // Infinite scroll handler
  const handleFeedScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const target = e.currentTarget;
    if (
      target.scrollHeight - target.scrollTop - target.clientHeight < 200 &&
      !postsLoading &&
      posts.length < MOCK_POSTS.length
    ) {
      setPostsLoading(true);
      setTimeout(() => {
        setPosts([...posts, ...MOCK_POSTS.slice(posts.length, posts.length + 1)]);
        setPostsLoading(false);
      }, 300);
    }
  };

  return (
    <div className="flex flex-col h-full w-full bg-brand-paper overflow-hidden">
      {/* Header */}
      <Header
        notificationCount={3}
        onProfileClick={() => onNavigate?.("profile")}
      />

      {/* Scrollable content */}
      <div className="flex-1 overflow-y-auto no-scrollbar pb-24">
        {/* Welcome Card */}
        <WelcomeCard
          userName="Sarah"
          upcomingEventCount={2}
          newMembersCount={3}
          onBrowseAll={() => onNavigate?.("events")}
        />

        {/* Challenges Section */}
        <div className="py-6 border-b border-brand-border">
          <Carousel
            items={MOCK_CHALLENGES}
            title="Challenges"
            itemCount={MOCK_CHALLENGES.length}
            renderItem={(challenge) => <ChallengeCard challenge={challenge} />}
            onViewAll={() => onNavigate?.("challenges")}
          />
        </div>

        {/* Events Section */}
        <div className="py-6 border-b border-brand-border px-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <h2 className="font-display text-[20px] font-black text-brand-ink">
                Events
              </h2>
              <span className="inline-flex items-center justify-center bg-brand-primary/15 text-brand-primary rounded-full w-6 h-6 text-[12px] font-bold">
                {events.length}
              </span>
            </div>
            <button
              type="button"
              onClick={() => onNavigate?.("events")}
              className="text-brand-primary text-[13px] font-bold active:scale-95 transition-transform"
            >
              View All
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {events.slice(0, 2).map((event) => (
              <EventCard
                // @ts-expect-error - React handles key prop separately
                key={event.id}
                event={event}
                onDetails={() => onNavigate?.("event_detail", { id: event.id })}
                onCancel={() => handleCancelRsvp(event)}
              />
            ))}
          </div>
        </div>

        {/* Communities Section */}
        <div className="py-6 border-b border-brand-border">
          <Carousel<Community>
            items={communities.filter((c) => c.joined)}
            title="Your Communities"
            itemCount={communities.filter((c) => c.joined).length}
            renderItem={(community) => <CommunityCard community={community} />}
            onViewAll={() => onNavigate?.("communities")}
          />
        </div>

        {/* Corporate Champions Section */}
        <div className="py-6 border-b border-brand-border">
          <Carousel<Champion>
            items={champions}
            title="Corporate Champions"
            itemCount={champions.length}
            renderItem={(champion) => (
              <ChampionCard
                champion={champion}
                onFollow={() => handleFollow(champion)}
                onChallenge={() => handleChallenge(champion)}
              />
            )}
          />
        </div>

        {/* Suggested Communities Section */}
        <div className="py-6 border-b border-brand-border">
          <Carousel<SuggestedCommunity>
            items={suggested}
            title="Suggested For You"
            itemCount={suggested.length}
            emptyMessage="You've joined all our suggestions! 🎉"
            renderItem={(community) => (
              <SuggestedCommunityCard
                community={community}
                onJoin={() => handleJoinSuggested(community)}
              />
            )}
          />
        </div>

        {/* Feed Section */}
        <div className="py-6">
          <FeedToggle activeTab={feedType} onTabChange={handleFeedToggle} />
          <div
            ref={feedRef}
            onScroll={handleFeedScroll}
            className="flex flex-col gap-3 px-6 py-6 max-h-96 overflow-y-auto no-scrollbar"
          >
            <AnimatePresence>
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard
                    // @ts-expect-error - React handles key prop separately
                    key={post.id}
                    post={post}
                    onLike={() => handleLike(post.id)}
                    onComment={() => handleComment(post.id)}
                    onShare={() => handleShare(post.id)}
                  />
                ))
              ) : (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="text-center py-8 text-brand-muted text-[14px] font-medium"
                >
                  No posts yet. Start following communities to see updates!
                </motion.div>
              )}
            </AnimatePresence>
            {postsLoading && (
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
                className="text-center text-brand-muted text-[12px]"
              >
                Loading...
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Toast / snackbar feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.25 }}
            className="absolute bottom-28 left-1/2 -translate-x-1/2 z-50 bg-brand-onyx text-white text-[13px] font-semibold px-5 py-3 rounded-full shadow-[0_8px_30px_rgba(0,0,0,0.25)] whitespace-nowrap"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
