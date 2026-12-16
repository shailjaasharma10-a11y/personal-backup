import { motion, AnimatePresence } from "motion/react";
import {
  Home,
  Search,
  MessageCircle,
  User,
  Activity as ActivityIcon,
} from "lucide-react";
import { useState } from "react";
import { HomePage } from "./HomePage";
import { ProfileView } from "./ProfileView";
import { LeaderboardView } from "./LeaderboardView";
import { DiscoverView } from "./DiscoverView";
import { ChatAssistant } from "./ChatAssistant";
import { ClubsView } from "./ClubsView";
import { BookCourtView } from "./BookCourtView";
import { ChallengeView } from "./ChallengeView";
import { StepathonView } from "./StepathonView";
import { EventDetailView, type EventDetail } from "./EventDetailView";
import { CommunityView, type CommunityDetail } from "./CommunityView";

export function MainApp() {
  const [activeTab, setActiveTab] = useState("home");
  const [internalRoute, setInternalRoute] = useState<string | null>(null);
  const [payload, setPayload] = useState<Record<string, any> | undefined>(
    undefined,
  );

  const handleNavigate = (
    route: string,
    data?: Record<string, any>,
  ) => {
    setPayload(data);
    setInternalRoute(route);
  };

  const handleBack = () => {
    setInternalRoute(null);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="h-full w-full flex flex-col relative bg-brand-paper overflow-hidden"
    >
      <AnimatePresence mode="wait">
        {internalRoute ? (
          <motion.div
            key="internal-route"
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 50 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0 z-50 bg-brand-paper"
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
              <EventDetailView
                onBack={handleBack}
                event={payload as EventDetail | undefined}
              />
            )}
            {internalRoute === "community" && (
              <CommunityView
                onBack={handleBack}
                community={payload as CommunityDetail | undefined}
              />
            )}
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Dynamic Content based on activeTab */}
      {activeTab === "home" && <HomePage onNavigate={handleNavigate} />}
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
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex items-center gap-2.5 z-40">
        {/* Main pill */}
        <div className="bg-brand-paper/90 backdrop-blur-xl border border-black/5 dark:border-white/10 rounded-full px-3 py-2.5 flex items-center gap-1 shadow-[0_8px_30px_rgba(0,0,0,0.12)]">
          {[
            { id: "home", icon: Home, label: "Home" },
            { id: "leaderboard", icon: ActivityIcon, label: "Activity" },
            { id: "chat", icon: MessageCircle, label: "Coach" },
            { id: "profile", icon: User, label: "Profile" },
          ].map(({ id, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`flex items-center justify-center rounded-full transition-all duration-300 ${
                  active
                    ? "bg-brand-onyx dark:bg-brand-primary text-white px-4 py-2.5"
                    : "text-brand-muted hover:text-brand-ink p-2.5"
                }`}
              >
                <Icon
                  className={`w-[22px] h-[22px] ${id === "chat" && active ? "fill-current" : ""}`}
                />
              </button>
            );
          })}
        </div>

        {/* Separate circular search button */}
        <button
          onClick={() => setActiveTab("discover")}
          className={`w-[52px] h-[52px] rounded-full flex items-center justify-center shadow-[0_8px_30px_rgba(0,0,0,0.18)] transition-all duration-300 active:scale-95 ${
            activeTab === "discover"
              ? "bg-brand-primary text-white"
              : "bg-brand-onyx dark:bg-brand-primary text-white hover:bg-brand-primary"
          }`}
        >
          <Search className="w-[22px] h-[22px]" />
        </button>
      </div>
    </motion.div>
  );
}
