import { motion } from "motion/react";
import { ArrowLeft, Trophy, Users, TrendingUp, Medal } from "lucide-react";

export function ChallengeView({ onBack }: { onBack: () => void }) {
  return (
    <div className="flex-1 bg-brand-surface overflow-y-auto no-scrollbar relative z-50 h-full flex flex-col">
      <div className="bg-[#1A3628] pt-12 pb-8 px-6 relative overflow-hidden shrink-0 rounded-b-[40px] shadow-lg">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#2D5A42] rounded-full blur-3xl opacity-50 transform translate-x-1/3 -translate-y-1/4"></div>

        <div className="relative z-10 flex items-center justify-between mb-8">
          <button
            onClick={onBack}
            className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center text-white active:scale-95 transition-transform backdrop-blur-sm border border-white/20"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="px-3 py-1 bg-white/10 backdrop-blur-md rounded-lg text-[10px] font-bold tracking-widest text-white/90 uppercase border border-white/10">
            Company Wide
          </div>
        </div>

        <div className="relative z-10">
          <h1 className="text-[32px] font-black text-white leading-tight tracking-tight mb-2">
            Q3 Stepathon
          </h1>
          <p className="text-white/70 text-[14px] font-medium leading-relaxed max-w-[280px]">
            Compete with colleagues across all regions. The first to hit 100k
            steps wins the grand prize!
          </p>
        </div>
      </div>

      <div className="flex-1 px-6 -mt-4 relative z-20 pb-8 space-y-4">
        <div className="bg-brand-paper rounded-[24px] p-5 border border-brand-border shadow-sm flex items-center justify-between">
          <div>
            <p className="text-[12px] font-bold text-brand-muted mb-1">
              Your Progress
            </p>
            <h2 className="text-2xl font-black text-brand-ink">
              42,000{" "}
              <span className="text-[14px] text-brand-muted font-medium">
                / 100k
              </span>
            </h2>
          </div>
          <div className="w-12 h-12 bg-brand-primary-light rounded-xl flex items-center justify-center text-brand-primary">
            <TrendingUp className="w-6 h-6" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-brand-paper rounded-[24px] p-4 border border-brand-border shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 bg-[#E8F3F1] text-[#2D5A42] rounded-full flex items-center justify-center mb-2">
              <Users className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-[16px] text-brand-ink">245</h3>
            <p className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
              Participants
            </p>
          </div>
          <div className="bg-brand-paper rounded-[24px] p-4 border border-brand-border shadow-sm flex flex-col items-center justify-center text-center">
            <div className="w-10 h-10 bg-[#FFF4E5] text-[#A67C52] rounded-full flex items-center justify-center mb-2">
              <Medal className="w-5 h-5" />
            </div>
            <h3 className="font-bold text-[16px] text-brand-ink">Top 15%</h3>
            <p className="text-[11px] font-bold text-brand-muted uppercase tracking-wider">
              Your Rank
            </p>
          </div>
        </div>

        <div className="bg-brand-paper rounded-[24px] p-5 border border-brand-border shadow-sm">
          <h3 className="font-bold text-[16px] text-brand-ink mb-4">
            Top Performers
          </h3>
          <div className="space-y-4">
            {[
              { name: "Sarah Jenkins", steps: "89,430", dept: "Engineering" },
              { name: "Mike Chen", steps: "82,100", dept: "Marketing" },
              { name: "Anna Smith", steps: "79,850", dept: "Design" },
            ].map((person, i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-brand-surface overflow-hidden border border-brand-border font-bold flex items-center justify-center text-brand-ink">
                    #{i + 1}
                  </div>
                  <div>
                    <h4 className="font-bold text-[14px] text-brand-ink">
                      {person.name}
                    </h4>
                    <p className="text-[11px] text-brand-muted font-medium">
                      {person.dept}
                    </p>
                  </div>
                </div>
                <div className="font-bold text-[14px] text-brand-ink">
                  {person.steps}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button className="w-full py-4 bg-brand-primary text-white font-bold text-[15px] rounded-2xl shadow-lg shadow-brand-primary/30 active:scale-[0.98] transition-transform mt-4">
          Sync Device Data
        </button>
      </div>
    </div>
  );
}
