
import React from 'react';
import { FileText, Search, ShieldCheck, ArrowUpRight, Plus, Activity, Calendar, Users, Edit2, MapPin, Sparkles } from 'lucide-react';

interface HomeViewProps {
  onStartClaim: () => void;
}

export const HomeView: React.FC<HomeViewProps> = ({ onStartClaim }) => {
  return (
    <div className="w-full animate-fade-in relative z-10 pb-20">
      {/* Header Splash */}
      <div className="absolute top-0 left-0 right-0 h-[380px] -mx-6 -mt-6 lg:-mx-8 lg:-mt-8 bg-cover bg-center rounded-b-[4rem] z-0 overflow-hidden" 
           style={{ backgroundImage: 'url(https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&q=80&w=2400)' }}>
          <div className="absolute inset-0 bg-[#153D3D]/40"></div>
          <div className="absolute inset-0 bg-gradient-to-t from-[#FAF9F6] via-transparent to-transparent"></div>
      </div>

      {/* Policy Card Overlay */}
      <div className="relative z-10 pt-32 px-4 md:px-0 mb-16">
        <div className="bg-white/95 backdrop-blur-xl rounded-[3rem] shadow-2xl shadow-[#153D3D]/15 p-10 md:p-12 max-w-5xl border border-white/50 mx-auto group">
            <div className="flex flex-col md:flex-row justify-between items-start gap-8">
                <div className="flex-1">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 rounded-xl bg-[#153D3D] text-white flex items-center justify-center shadow-lg">
                            <ShieldCheck size={20} />
                        </div>
                        <span className="text-[10px] font-bold text-[#153D3D]/40 uppercase tracking-[0.2em]">Active Policy</span>
                    </div>
                    <h1 className="text-4xl md:text-6xl font-light text-[#153D3D] tracking-tight mb-4">
                        Health Shield <span className="font-bold">Premier</span>
                    </h1>
                    <div className="flex items-center gap-4 text-[#153D3D]/50 font-medium">
                        <p>Policy #88219-X</p>
                        <div className="w-1.5 h-1.5 rounded-full bg-[#153D3D]/20"></div>
                        <p>Family Floater (4 Members)</p>
                    </div>
                </div>

                <div className="grid grid-cols-2 gap-4 w-full md:w-auto">
                    <StatBox label="Limit Remaining" value="₹ 4.2L" />
                    <StatBox label="Renewal Date" value="Oct 2025" />
                </div>
            </div>

            <div className="mt-12 pt-10 border-t border-[#153D3D]/5 flex flex-col md:flex-row items-center justify-between gap-8">
                <div className="flex items-center gap-8">
                    <div className="flex items-center gap-2 group cursor-pointer">
                        <MapPin size={18} className="text-[#153D3D]/30 group-hover:text-[#153D3D] transition-colors" />
                        <span className="text-sm font-bold text-[#153D3D]/60 uppercase tracking-widest">Network Coverage: All India</span>
                    </div>
                    <div className="flex items-center gap-2 group cursor-pointer">
                        <Calendar size={18} className="text-[#153D3D]/30 group-hover:text-[#153D3D] transition-colors" />
                        <span className="text-sm font-bold text-[#153D3D]/60 uppercase tracking-widest">Valid for 342 days</span>
                    </div>
                </div>
                
                <div className="flex -space-x-4">
                    {[1, 2, 3].map(i => (
                        <img key={i} className="w-12 h-12 rounded-full border-[4px] border-white shadow-xl" src={`https://api.dicebear.com/7.x/avataaars/svg?seed=member${i}`} alt="member" />
                    ))}
                    <div className="w-12 h-12 rounded-full border-[4px] border-white bg-[#FAF9F6] text-[#153D3D]/40 flex items-center justify-center text-xs font-bold shadow-xl hover:bg-[#153D3D] hover:text-white transition-all cursor-pointer">
                        <Plus size={16} />
                    </div>
                </div>
            </div>
        </div>
      </div>

      {/* Workspace Actions */}
      <div className="max-w-6xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
             {/* Hero Claim Trigger */}
             <button 
                onClick={onStartClaim}
                className="lg:col-span-7 h-[420px] group relative bg-[#153D3D] rounded-[3rem] p-12 text-left overflow-hidden shadow-2xl shadow-[#153D3D]/20 hover:-translate-y-2 transition-all duration-700"
             >
                <div className="relative z-10 h-full flex flex-col justify-between">
                    <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-white backdrop-blur-md group-hover:rotate-6 transition-transform">
                        <Plus size={32} />
                    </div>
                    <div>
                        <div className="flex items-center gap-2 mb-4">
                            <Sparkles size={16} className="text-white animate-pulse" />
                            <span className="text-[10px] font-bold text-white/40 uppercase tracking-[0.3em]">AI-Powered Adjudication</span>
                        </div>
                        <h2 className="text-5xl font-light text-white tracking-tighter mb-4 leading-tight">
                            Start a <span className="font-bold">Claim.</span>
                        </h2>
                        <p className="text-white/60 text-lg max-w-sm leading-relaxed">
                            Upload your documents and let our AI intelligence pre-verify your coverage and adjudicate in real-time.
                        </p>
                    </div>
                </div>
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-bl from-[#2C5F5F] to-transparent rounded-full blur-3xl opacity-40 translate-x-1/4 -translate-y-1/4 group-hover:scale-110 transition-transform duration-1000"></div>
             </button>

             {/* Secondary Cards */}
             <div className="lg:col-span-5 grid grid-rows-2 gap-8">
                <div className="bg-white rounded-[3rem] p-10 border border-[#153D3D]/5 shadow-xl shadow-[#153D3D]/5 hover:shadow-2xl transition-all group cursor-pointer flex flex-col justify-between">
                    <div className="w-14 h-14 rounded-2xl bg-[#FAF9F6] flex items-center justify-center text-[#153D3D] group-hover:bg-[#153D3D] group-hover:text-white transition-all">
                        <Activity size={24} />
                    </div>
                    <div>
                        <h4 className="text-2xl font-bold text-[#153D3D] mb-1">Live Tracking</h4>
                        <p className="text-[#153D3D]/40 text-sm font-medium">1 Active Claim • CLM-2024-88</p>
                    </div>
                </div>

                <div className="bg-[#FAF9F6] rounded-[3rem] p-10 border border-[#153D3D]/5 hover:bg-white hover:shadow-2xl transition-all group cursor-pointer flex flex-col justify-between overflow-hidden relative">
                    <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-[#153D3D] shadow-sm group-hover:bg-[#153D3D] group-hover:text-white transition-all">
                        <Search size={24} />
                    </div>
                    <div>
                        <h4 className="text-2xl font-bold text-[#153D3D] mb-1">Search Policy</h4>
                        <p className="text-[#153D3D]/40 text-sm font-medium">Quick lookup for benefits</p>
                    </div>
                    <ArrowUpRight size={24} className="absolute top-10 right-10 text-[#153D3D]/10 group-hover:text-[#153D3D]/40 transition-colors" />
                </div>
             </div>
          </div>
      </div>
    </div>
  );
};

const StatBox = ({ label, value }: { label: string, value: string }) => (
    <div className="p-4 bg-[#FAF9F6] rounded-2xl border border-[#153D3D]/5">
        <p className="text-[10px] font-bold text-[#153D3D]/30 uppercase tracking-widest mb-1">{label}</p>
        <p className="text-xl font-bold text-[#153D3D]">{value}</p>
    </div>
);
