import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Search,
  MessageCircle,
  User,
  Activity as ActivityIcon,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { HomeFeed } from "./HomeFeed";
import { ProfileView } from "./ProfileView";
import { LeaderboardView } from "./LeaderboardView";
import { DiscoverView } from "./DiscoverView";
import { ChatAssistant } from "./ChatAssistant";
import { ClubsView } from "./ClubsView";
import { BookCourtView } from "./BookCourtView";
import { ChallengeView } from "./ChallengeView";
import { HostView } from "./HostView";
import { BrowseEventsView } from "./BrowseEventsView";
import { CreateClubView } from "./CreateClubView";
import { MyRsvpsView } from "./MyRsvpsView";
import { EventDetailView } from "./EventDetailView";
import { ClubDetailView } from "./ClubDetailView";

export function MainApp({
  showFeatured = false,
}: {
  showFeatured?: boolean;
}) {
  const [activeTab, setActiveTab] = useState("home");
  const [internalRoute, setInternalRoute] = useState<string | null>(null);

  const handleNavigate = (route: string) => {
    setInternalRoute(route);
  };

  const handleBack = () => {
    setInternalRoute(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full w-full flex flex-col relative bg-white overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {internalRoute ? (
          <motion.div
            key="internal-route"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-50 bg-white"
          >
            {internalRoute === "host" && <HostView onBack={handleBack} />}
            {internalRoute === "browse_events" && (
              <BrowseEventsView onBack={handleBack} />
            )}
            {internalRoute === "create_club" && (
              <CreateClubView onBack={handleBack} />
            )}
            {internalRoute === "my_rsvps" && (
              <MyRsvpsView onBack={handleBack} />
            )}
            {internalRoute === "clubs" && <ClubsView onBack={handleBack} />}
            {internalRoute === "event_detail" && (
              <EventDetailView onBack={handleBack} />
            )}
            {internalRoute === "club_detail" && (
              <ClubDetailView onBack={handleBack} />
            )}
            {internalRoute === "leaderboard" && (
              <LeaderboardView onBack={handleBack} />
            )}
            {internalRoute === "book_court" && (
              <BookCourtView onBack={handleBack} />
            )}
            {internalRoute === "challenge" && (
              <ChallengeView onBack={handleBack} />
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Dynamic Content based on activeTab */}
      {activeTab === "home" && (
        <HomeFeed onNavigate={handleNavigate} showFeatured={showFeatured} />
      )}
      {activeTab === "discover" && <DiscoverView />}
      {activeTab === "chat" && (
        <div className="flex-1 pb-24 bg-brand-surface relative flex flex-col min-h-0">
          <div className="pt-12 pb-3 px-5 shrink-0 bg-white border-b border-brand-border/60 shadow-sm z-10">
            <div className="flex items-center gap-3">
              <div className="relative shrink-0">
                <motion.div
                  animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0, 0.5] }}
                  transition={{ repeat: Infinity, duration: 2.4 }}
                  className="absolute inset-0 rounded-full bg-brand-primary"
                />
                <div className="relative w-11 h-11 rounded-full bg-gradient-to-br from-brand-primary to-[#3FB57F] flex items-center justify-center text-white shadow-lg shadow-brand-primary/30 ring-2 ring-white">
                  <Sparkles className="w-5 h-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-[#3FB57F] rounded-full border-2 border-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h1 className="text-[18px] font-black text-brand-ink leading-tight">
                    Rally Coach
                  </h1>
                  <span className="text-[9px] font-black tracking-widest uppercase text-brand-primary bg-brand-primary-light px-1.5 py-0.5 rounded">
                    AI
                  </span>
                </div>
                <p className="text-brand-muted text-[12px] font-semibold flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#3FB57F] inline-block" />
                  Online · Always here to help
                </p>
              </div>
            </div>
          </div>
          <ChatAssistant />
        </div>
      )}
      {activeTab === "leaderboard" && <LeaderboardView />}
      {activeTab === "profile" && <ProfileView />}

      {/* Floating Bottom Navigation */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-brand-ink text-white rounded-[28px] px-6 py-4 flex items-center justify-between w-[92%] max-w-[360px] shadow-2xl z-40">
        <button
          onClick={() => setActiveTab("home")}
          className={`transition-colors ${activeTab === "home" ? "text-white" : "text-white/40 hover:text-white/80"}`}
        >
          <Home className="w-6 h-6" />
        </button>
        <button
          onClick={() => setActiveTab("discover")}
          className={`transition-colors ${activeTab === "discover" ? "text-white" : "text-white/40 hover:text-white/80"}`}
        >
          <Search className="w-6 h-6" />
        </button>
        <button
          onClick={() => setActiveTab("chat")}
          className="bg-brand-primary text-white p-3.5 rounded-full -mt-10 border-[6px] border-white shadow-xl hover:scale-105 transition-transform"
        >
          <MessageCircle className="w-6 h-6 fill-current" />
        </button>
        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`transition-colors ${activeTab === "leaderboard" ? "text-white" : "text-white/40 hover:text-white/80"}`}
        >
          <ActivityIcon className="w-6 h-6" />
        </button>
        <button
          onClick={() => setActiveTab("profile")}
          className={`p-1.5 rounded-full transition-all ${activeTab === "profile" ? "bg-white/30 text-white" : "bg-white/10 text-white/40 hover:bg-white/20"}`}
        >
          <User className="w-5 h-5" />
        </button>
      </div>
    </motion.div>
  );
}
