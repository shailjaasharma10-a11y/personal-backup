import { motion } from "motion/react";
import {
  ArrowLeft,
  Share2,
  Users,
  Medal,
  Activity,
  Flame,
  Trophy,
  ChevronRight,
} from "lucide-react";

export function StepathonView({ onBack }: { onBack: () => void }) {
  const leaderboard = [
    {
      rank: 1,
      name: "Sarah Jenkins",
      dept: "Engineering",
      steps: "89,430",
      avatar: "SJ",
    },
    {
      rank: 2,
      name: "Mike Chen",
      dept: "Marketing",
      steps: "82,100",
      avatar: "MC",
    },
    {
      rank: 3,
      name: "Anna Smith",
      dept: "Design",
      steps: "79,850",
      avatar: "AS",
    },
    {
      rank: 4,
      name: "David Lee",
      dept: "Product",
      steps: "75,200",
      avatar: "DL",
    },
  ];

  return (
    <div className="h-full bg-[#F7F9FA] relative flex flex-col overflow-hidden">
      <div className="flex-1 overflow-y-auto pb-28 relative">
        {/* Hero Header */}
        <div className="relative bg-brand-onyx text-white rounded-b-[40px] pt-12 pb-16 px-6 overflow-hidden">
          {/* Decorative Background Elements */}
          <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-brand-primary/20 rounded-full blur-[80px] -mr-32 -mt-32 mix-blend-screen pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-[#4A8B78]/20 rounded-full blur-[60px] -ml-20 -mb-20 mix-blend-screen pointer-events-none" />

          {/* Top Nav */}
          <div className="flex items-center justify-between relative z-10 mb-10">
            <button
              onClick={onBack}
              className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white backdrop-blur-md border border-white/10 active:scale-95 transition-transform"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <button className="w-11 h-11 rounded-full bg-white/10 flex items-center justify-center text-white backdrop-blur-md border border-white/10 active:scale-95 transition-transform">
              <Share2 className="w-5 h-5" />
            </button>
          </div>

          {/* Title & Info */}
          <div className="relative z-10 text-center">
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-md text-white border border-white/10 px-3 py-1.5 rounded-full text-[11px] font-black uppercase tracking-widest mb-4"
            >
              <Flame className="w-3.5 h-3.5 text-[#FFD166]" /> Active Challenge
            </motion.div>
            <motion.h1
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="text-[36px] font-black leading-tight mb-3 tracking-tight"
            >
              Company
              <br />
              Stepathon
            </motion.h1>
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="text-white/70 text-[14px] font-medium max-w-[260px] mx-auto leading-relaxed"
            >
              Hit 100k steps this month. Represent your team and win prizes!
            </motion.p>
          </div>
        </div>

        <div className="px-5 -mt-8 relative z-20 space-y-4">
          {/* Main Progress Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-brand-paper rounded-[28px] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-[#F0F2F5]"
          >
            <div className="flex justify-between items-end mb-5">
              <div>
                <p className="text-[13px] font-bold text-brand-muted uppercase tracking-widest mb-2">
                  Your Progress
                </p>
                <div className="flex items-baseline gap-1">
                  <span className="text-[40px] font-black text-brand-ink tracking-tighter leading-none">
                    42,000
                  </span>
                </div>
              </div>
              <div className="text-right">
                <span className="text-[15px] font-bold text-brand-muted">
                  / 100k steps
                </span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-4 bg-[#F0F2F5] rounded-full overflow-hidden mb-3">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: "42%" }}
                transition={{ duration: 1, delay: 0.5, ease: "easeOut" }}
                className="h-full bg-gradient-to-r from-brand-primary to-[#7A936C] rounded-full"
              />
            </div>
            <p className="text-[13px] font-medium text-brand-muted text-center">
              <strong className="text-brand-ink">58,000 steps</strong> remaining
              to goal
            </p>
          </motion.div>

          {/* Stats Grid */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="grid grid-cols-2 gap-4"
          >
            <div className="bg-brand-paper rounded-[24px] p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-[#F0F2F5] flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#F4F7F6] flex items-center justify-center text-brand-primary shrink-0">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[20px] font-black text-brand-ink leading-none mb-1">
                  245
                </span>
                <span className="block text-[11px] font-bold text-brand-muted uppercase tracking-widest">
                  Joined
                </span>
              </div>
            </div>
            <div className="bg-brand-paper rounded-[24px] p-5 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-[#F0F2F5] flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-[#FFF8EE] flex items-center justify-center text-[#D49E43] shrink-0">
                <Medal className="w-5 h-5" />
              </div>
              <div>
                <span className="block text-[20px] font-black text-brand-ink leading-none mb-1">
                  15%
                </span>
                <span className="block text-[11px] font-bold text-brand-muted uppercase tracking-widest">
                  Top Rank
                </span>
              </div>
            </div>
          </motion.div>

          {/* Leaderboard Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="bg-brand-paper rounded-[28px] p-6 shadow-[0_4px_20px_rgb(0,0,0,0.03)] border border-[#F0F2F5]"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-[18px] font-black text-brand-ink">
                Leaderboard
              </h3>
              <button className="text-[13px] font-bold text-brand-primary flex items-center">
                View all <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-5">
              {leaderboard.map((user, i) => (
                <div key={i} className="flex items-center gap-4">
                  <div className="relative">
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-[14px] border-2 border-brand-paper shadow-sm ${
                        i === 0
                          ? "bg-gradient-to-br from-[#FFE3A3] to-[#FFC53D] text-[#8C6200]"
                          : i === 1
                            ? "bg-gradient-to-br from-[#E3E8EF] to-[#C1C8D4] text-[#4A5568]"
                            : i === 2
                              ? "bg-gradient-to-br from-[#FFD8C2] to-[#FFAD85] text-[#9C3800]"
                              : "bg-[#F4F6F8] text-brand-muted"
                      }`}
                    >
                      {user.avatar}
                    </div>
                    {i < 3 && (
                      <div
                        className={`absolute -bottom-1 -right-1 w-5 h-5 rounded-full border-2 border-brand-paper flex items-center justify-center text-[10px] ${
                          i === 0
                            ? "bg-[#FFC53D] text-white"
                            : i === 1
                              ? "bg-[#C1C8D4] text-white"
                              : "bg-[#FFAD85] text-white"
                        }`}
                      >
                        <Trophy className="w-2.5 h-2.5" />
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-[15px] text-brand-ink truncate">
                      {user.name}
                    </h4>
                    <p className="text-[12px] text-brand-muted font-medium truncate">
                      {user.dept}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-[15px] text-brand-ink">
                      {user.steps}
                    </div>
                    <div className="text-[10px] font-bold text-brand-muted uppercase tracking-widest">
                      Steps
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Action Button */}
      <div className="absolute bottom-8 left-0 right-0 px-6 z-50 pointer-events-none">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="w-full bg-brand-onyx text-white py-4 rounded-[20px] font-bold text-[16px] shadow-[0_8px_30px_rgba(26,28,30,0.3)] flex items-center justify-center gap-2 pointer-events-auto"
        >
          <Activity className="w-5 h-5" /> Sync Device Data
        </motion.button>
      </div>
    </div>
  );
}
