import { motion } from "motion/react";
import { Settings, Moon, Sun } from "lucide-react";
import { useTheme } from "../theme";

export function ProfileView() {
  const { dark, toggleDark } = useTheme();
  return (
    <div className="flex-1 overflow-y-auto no-scrollbar pb-32">
      <div className="px-6 pt-12 pb-6 flex flex-col items-center bg-brand-paper relative z-10 shadow-sm border-b border-brand-border">
        <div className="w-full flex justify-between items-center absolute top-12 left-0 px-6">
          <h1 className="text-xl font-bold text-brand-ink">Profile</h1>
          <button className="p-2 rounded-full border border-brand-border hover:bg-brand-surface transition-colors">
            <Settings className="w-5 h-5 text-brand-ink" />
          </button>
        </div>

        <div className="relative mb-3 mt-12">
          <div className="w-28 h-28 rounded-full bg-brand-primary-light flex items-center justify-center overflow-hidden border-4 border-brand-paper shadow-md">
            <img
              src="https://api.dicebear.com/7.x/notionists/svg?seed=Andhika&backgroundColor=F2F5EF"
              alt="Profile"
              className="w-full h-full object-cover"
            />
          </div>
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 bg-brand-primary text-white text-[11px] font-bold px-4 py-1.5 rounded-full border-2 border-brand-paper whitespace-nowrap shadow-sm">
            🔥 23 Streaks
          </div>
        </div>

        <h2 className="text-2xl font-black text-brand-ink uppercase tracking-tighter mt-2 text-center leading-tight">
          ANDHIKA GONZALES
        </h2>
        <p className="text-[13px] text-brand-muted font-medium mt-1">
          Level 4 · Senior Host
        </p>

        <div className="flex gap-2 mt-4">
          <span className="px-3 py-1.5 bg-brand-surface border border-brand-border rounded-full text-[13px] font-semibold text-brand-ink flex items-center gap-1.5 shadow-sm">
            🎾 Tennis
          </span>
          <span className="px-3 py-1.5 bg-brand-surface border border-brand-border rounded-full text-[13px] font-semibold text-brand-ink flex items-center gap-1.5 shadow-sm">
            🏀 Basketball
          </span>
        </div>

        {/* Stats Row */}
        <div className="flex justify-between w-full mt-8 px-2 bg-brand-surface rounded-[24px] p-6 border border-brand-border">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-brand-ink">23</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-widest mt-1">
              Coaching
            </span>
          </div>
          <div className="w-px h-12 bg-brand-border"></div>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-brand-primary">126</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-widest mt-1">
              Matches
            </span>
          </div>
          <div className="w-px h-12 bg-brand-border"></div>
          <div className="flex flex-col items-center">
            <span className="text-3xl font-black text-brand-ink">78%</span>
            <span className="text-[10px] text-brand-muted font-bold uppercase tracking-widest mt-1">
              Win Rate
            </span>
          </div>
        </div>

        <button className="w-full mt-6 py-4 bg-brand-onyx text-white font-bold rounded-full shadow-lg hover:bg-black transition-colors">
          Edit Profile
        </button>
      </div>

      <div className="px-4 py-8 space-y-6">
        {/* Appearance / Dark Mode */}
        <div>
          <h3 className="text-lg font-bold text-brand-ink px-2 mb-3">
            Appearance
          </h3>
          <button
            onClick={toggleDark}
            className="w-full flex items-center justify-between bg-brand-paper p-4 rounded-[20px] border border-brand-border shadow-sm active:scale-[0.99] transition-transform"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-brand-surface border border-brand-border flex items-center justify-center text-brand-ink">
                {dark ? (
                  <Moon className="w-5 h-5" />
                ) : (
                  <Sun className="w-5 h-5" />
                )}
              </div>
              <div className="text-left">
                <p className="font-bold text-[14px] text-brand-ink">
                  Dark Mode
                </p>
                <p className="text-[11px] text-brand-muted font-medium">
                  {dark ? "On" : "Off"}
                </p>
              </div>
            </div>
            <span
              className={`w-12 h-7 rounded-full p-1 flex transition-colors ${
                dark ? "bg-brand-primary justify-end" : "bg-brand-border justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white shadow-sm" />
            </span>
          </button>
        </div>

        <h3 className="text-lg font-bold text-brand-ink px-2">Your Clubs</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-brand-paper p-4 rounded-[20px] border border-brand-border shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center text-2xl mb-3">
              🏀
            </div>
            <h4 className="font-bold text-[14px]">Hoops Squad</h4>
            <p className="text-[11px] text-brand-muted font-medium mt-1">
              24 Members
            </p>
          </div>
          <div className="bg-brand-paper p-4 rounded-[20px] border border-brand-border shadow-sm flex flex-col items-center text-center">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-2xl mb-3">
              🏃
            </div>
            <h4 className="font-bold text-[14px]">Morning Run</h4>
            <p className="text-[11px] text-brand-muted font-medium mt-1">
              12 Members
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
