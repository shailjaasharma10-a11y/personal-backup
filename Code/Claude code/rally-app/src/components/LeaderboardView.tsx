import { Trophy, Medal, ChevronUp, ArrowLeft } from "lucide-react";

export function LeaderboardView({ onBack }: { onBack?: () => void }) {
  const leaders = [
    {
      rank: 1,
      name: "Priya Sharma",
      score: "12,450",
      avatar: "Priya",
      change: "up",
    },
    {
      rank: 2,
      name: "Alex Rivera",
      score: "11,800",
      avatar: "Alex",
      change: "same",
    },
    {
      rank: 3,
      name: "Andhika Gonzales",
      score: "10,950",
      avatar: "Andhika",
      change: "up",
      isMe: true,
    },
    {
      rank: 4,
      name: "Sarah Jenkins",
      score: "9,200",
      avatar: "Sarah",
      change: "down",
    },
    {
      rank: 5,
      name: "David Kim",
      score: "8,450",
      avatar: "David",
      change: "up",
    },
  ];

  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32 bg-brand-surface">
      <div className="bg-brand-ink pt-16 pb-8 px-6 rounded-b-[40px] text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-primary rounded-full blur-[80px] opacity-40"></div>
        {onBack && (
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-sm flex items-center justify-center text-white active:scale-95 transition-transform border border-white/20 mb-4 relative z-10"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
        )}
        <h1 className="text-3xl font-black tracking-tight relative z-10">
          Leaderboard
        </h1>
        <p className="text-white/70 font-medium text-[14px] mt-2 relative z-10">
          Company-wide activity ranking
        </p>

        <div className="flex justify-between items-end mt-10 relative z-10 px-4">
          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-full border-2 border-white/20 bg-white/10 mb-2 overflow-hidden">
              <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Alex" />
            </div>
            <span className="text-[12px] font-bold">Alex</span>
            <span className="text-[10px] font-bold text-brand-primary-light">
              11.8k
            </span>
            <div className="h-16 w-12 bg-white/10 rounded-t-lg mt-2 border-t-2 border-white/30 flex items-end justify-center pb-2">
              <span className="text-xl font-black text-white/50">2</span>
            </div>
          </div>

          <div className="flex flex-col items-center -mb-2">
            <div className="w-20 h-20 rounded-full border-4 border-[#FFD700] bg-white/10 mb-2 overflow-hidden relative">
              <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Priya" />
            </div>
            <span className="text-[14px] font-bold text-[#FFD700]">Priya</span>
            <span className="text-[11px] font-bold text-white">12.4k</span>
            <div className="h-24 w-16 bg-gradient-to-t from-brand-primary to-[#FFD700]/30 rounded-t-lg mt-2 border-t-4 border-[#FFD700] flex items-end justify-center pb-4 shadow-[0_0_20px_rgba(255,215,0,0.3)]">
              <span className="text-3xl font-black text-[#FFD700]">1</span>
            </div>
          </div>

          <div className="flex flex-col items-center">
            <div className="w-14 h-14 rounded-full border-2 border-brand-primary bg-white/10 mb-2 overflow-hidden">
              <img src="https://api.dicebear.com/7.x/notionists/svg?seed=Andhika&backgroundColor=F2F5EF" />
            </div>
            <span className="text-[12px] font-bold text-brand-primary">
              You
            </span>
            <span className="text-[10px] font-bold text-brand-primary-light">
              10.9k
            </span>
            <div className="h-12 w-12 bg-brand-primary/30 rounded-t-lg mt-2 border-t-2 border-brand-primary flex items-end justify-center pb-2">
              <span className="text-xl font-black text-brand-primary">3</span>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 py-6">
        <div className="bg-white rounded-[24px] shadow-sm border border-brand-border p-2">
          {leaders.map((leader, i) => (
            <div
              key={i}
              className={`flex items-center gap-4 p-3 rounded-[16px] ${leader.isMe ? "bg-brand-surface border border-brand-border" : ""}`}
            >
              <div className="w-6 text-center font-bold text-[15px] text-brand-muted">
                {leader.rank}
              </div>
              <div className="w-12 h-12 rounded-full overflow-hidden bg-brand-surface shrink-0">
                <img
                  src={`https://api.dicebear.com/7.x/notionists/svg?seed=${leader.avatar}&backgroundColor=F2F5EF`}
                />
              </div>
              <div className="flex-1">
                <h4
                  className={`font-bold text-[15px] ${leader.isMe ? "text-brand-primary" : "text-brand-ink"}`}
                >
                  {leader.name}
                </h4>
                <p className="text-[12px] text-brand-muted font-semibold">
                  {leader.score} pts
                </p>
              </div>
              {leader.change === "up" && (
                <ChevronUp className="w-5 h-5 text-brand-primary" />
              )}
              {leader.change === "down" && (
                <ChevronUp className="w-5 h-5 text-red-400 rotate-180" />
              )}
              {leader.change === "same" && (
                <div className="w-5 h-[2px] bg-brand-border rounded-full"></div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
