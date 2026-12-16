import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Search,
  MessageCircle,
  User,
  Activity as ActivityIcon,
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
import { StepathonView } from "./StepathonView";
import { EventDetailView } from "./EventDetailView";

export function MainApp() {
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
            {internalRoute === "clubs" && <ClubsView onBack={handleBack} />}
            {internalRoute === "book_court" && (
              <BookCourtView onBack={handleBack} />
            )}
            {internalRoute === "challenge" && (
              <ChallengeView onBack={handleBack} />
            )}
            {internalRoute === "stepathon" && (
              <StepathonView onBack={handleBack} />
            )}
            {internalRoute === "event_detail" && (
              <EventDetailView onBack={handleBack} />
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Dynamic Content based on activeTab */}
      {activeTab === "home" && <HomeFeed onNavigate={handleNavigate} />}
      {activeTab === "discover" && <DiscoverView />}
      {activeTab === "chat" && (
        <div className="flex-1 pt-12 pb-24 bg-brand-surface relative">
          <div className="px-6 mb-4">
            <h1 className="text-2xl font-black text-brand-ink">AI Assistant</h1>
            <p className="text-brand-muted text-sm font-medium">
              Your personal coach
            </p>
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
