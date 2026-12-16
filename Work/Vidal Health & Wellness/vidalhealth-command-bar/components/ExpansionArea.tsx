import React, { useState, useEffect } from 'react';
import { ExpansionState, AppType } from '../types';
import { Icons, APPS, MOCK_APPOINTMENTS, MOCK_TRACKING_CLAIM, MOCK_MATERNITY_DETAILS } from '../constants';

interface ExpansionAreaProps {
  state: ExpansionState;
  selectedAppId: AppType;
  onConfirm: () => void;
}

const TypewriterText = ({ text, onComplete }: { text: string; onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (index < text.length) {
      const timeout = setTimeout(() => {
        setDisplayedText((prev) => prev + text[index]);
        setIndex((prev) => prev + 1);
      }, 15);
      return () => clearTimeout(timeout);
    } else if (onComplete) {
      onComplete();
    }
  }, [index, text, onComplete]);

  return <span>{displayedText}</span>;
};

const ChatAvatar = ({ color }: { color: string }) => (
  <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center shrink-0 shadow-sm border border-[#E5E7EB]">
    <div style={{ backgroundColor: color }} className="w-7 h-7 rounded-xl flex items-center justify-center text-white">
      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
      </svg>
    </div>
  </div>
);

const ClaimsTrackingCard = ({ onConfirm }: { onConfirm: () => void }) => {
  return (
    <div className="w-full max-w-[560px] bg-white rounded-[20px] shadow-[0_25px_60px_-15px_rgba(255,111,60,0.18)] border-l-[4px] border-[#FF6F3C] overflow-hidden animate-dropdown">
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h4 className="text-[22px] font-black text-[#1F2937] tracking-tight">Claim File #7893</h4>
            <span className="text-[14px] font-bold text-[#FF6F3C] uppercase tracking-widest leading-none">Status: Processing</span>
          </div>
          <div className="bg-[#FFF5F1] px-4 py-2 rounded-xl text-[#FF6F3C] text-[11px] font-black uppercase tracking-widest border border-[#FF6F3C]/10">
             Active View
          </div>
        </div>

        <div className="relative mb-12 px-1">
          <div className="absolute top-[13px] left-0 w-full h-[3px] bg-[#F1F5F9] z-0 rounded-full">
             <div className="h-full bg-[#FF6F3C] rounded-full" style={{ width: '66%' }}></div>
          </div>
          <div className="relative z-10 flex justify-between">
            {MOCK_TRACKING_CLAIM.stages.map((stage) => (
              <div key={stage.name} className="flex flex-col items-center">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-500 shadow-sm ${
                  stage.status === 'completed' ? 'bg-[#FF6F3C]' : 
                  stage.status === 'active' ? 'bg-white border-[3px] border-[#FF6F3C] animate-pulse-claims' : 
                  'bg-white border-[2px] border-[#E2E8F0]'
                }`}>
                  {stage.status === 'completed' && <Icons.Check />}
                  {stage.status === 'active' && <div className="w-2.5 h-2.5 rounded-full bg-[#FF6F3C]"></div>}
                </div>
                <div className="mt-4 text-center">
                   <div className={`text-[11px] font-black uppercase tracking-tight ${stage.status === 'pending' ? 'text-[#94A3B8]' : 'text-[#334155]'}`}>
                      {stage.name}
                   </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-10 gap-y-6 py-8 border-t border-[#F1F5F9] mb-8">
           {[
             { label: "Payable", val: MOCK_TRACKING_CLAIM.amount, icon: <Icons.Wallet /> },
             { label: "Network Provider", val: MOCK_TRACKING_CLAIM.provider, icon: <Icons.Hospital /> },
             { label: "Service", val: MOCK_TRACKING_CLAIM.type, icon: <Icons.FileText /> },
             { label: "Service Date", val: MOCK_TRACKING_CLAIM.serviceDate, icon: <Icons.Calendar /> }
           ].map((item, i) => (
             <div key={i} className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-2xl bg-[#FFF5F1] flex items-center justify-center text-[#FF6F3C]">
                   {item.icon}
                </div>
                <div className="min-w-0">
                   <span className="block text-[10px] font-black text-[#94A3B8] uppercase tracking-wider">{item.label}</span>
                   <span className="text-[15px] font-black text-[#1F2937] leading-tight truncate block">{item.val}</span>
                </div>
             </div>
           ))}
        </div>

        <div className="bg-[#FFF5F1] rounded-[16px] p-5 flex gap-5 items-center mb-8 border border-[#FF6F3C]/5">
           <div className="text-[26px]">⏱️</div>
           <p className="text-[14px] text-[#E65100] font-bold leading-snug">
              Verification stage. <span className="opacity-60 font-medium block text-[13px]">Est: {MOCK_TRACKING_CLAIM.estCompletion}.</span>
           </p>
        </div>

        <div className="flex gap-4">
            <button onClick={onConfirm} className="flex-1 h-14 bg-[#FF6F3C] hover:bg-[#E65100] text-white text-[15px] font-black rounded-2xl transition-all shadow-xl shadow-orange-100">
                View Full Summary
            </button>
            <button className="flex-1 h-14 bg-white border-2 border-[#FF6F3C] text-[#FF6F3C] hover:bg-orange-50/50 text-[15px] font-black rounded-2xl transition-all">
                Update Files
            </button>
        </div>
      </div>
    </div>
  );
};

const PolicyCoverageCard = ({ onConfirm }: { onConfirm: () => void }) => {
  return (
    <div className="w-full max-w-[620px] bg-white rounded-[24px] shadow-[0_30px_80px_-20px_rgba(37,99,235,0.18)] border-l-[6px] border-[#2563EB] overflow-hidden animate-dropdown">
      <div className="p-8">
        <div className="flex items-center gap-6 mb-8">
           <div className="w-14 h-14 rounded-2xl bg-[#2563EB] flex items-center justify-center text-white shadow-lg shadow-blue-100">
              <Icons.Check />
           </div>
           <div>
              <h4 className="text-[22px] font-black text-[#111827] leading-tight mb-1">{MOCK_MATERNITY_DETAILS.header}</h4>
              <p className="text-[14px] text-[#4B5563] font-medium">{MOCK_MATERNITY_DETAILS.subtext}</p>
           </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
           {MOCK_MATERNITY_DETAILS.benefits.map((benefit, i) => (
             <div key={i} className="group p-4 bg-[#DBEAFE]/30 border border-[#DBEAFE]/50 rounded-[18px] hover:bg-white hover:shadow-xl hover:-translate-y-1 hover:border-[#2563EB]/20 transition-all">
                <div className="flex items-center gap-3 mb-3">
                   <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-xl shadow-sm">
                      {benefit.icon}
                   </div>
                   <div className="min-w-0">
                      <h5 className="text-[13px] font-black text-[#1E3A8A] truncate">{benefit.title}</h5>
                      <span className="text-[12px] font-bold text-[#2563EB]">{benefit.coverage}</span>
                   </div>
                </div>
                <div className="h-1 w-full bg-[#E2E8F0] rounded-full overflow-hidden">
                   <div className="h-full bg-[#2563EB] rounded-full animate-grow-x"></div>
                </div>
             </div>
           ))}
        </div>

        <div className="flex flex-col gap-4">
           <div className="flex gap-4">
              <button onClick={onConfirm} className="flex-[1.5] h-14 bg-gradient-to-r from-[#2563EB] to-[#1E40AF] hover:brightness-110 text-white font-black rounded-2xl transition-all shadow-xl shadow-blue-100 flex items-center justify-center gap-2 text-[15px]">
                 Ask Details <Icons.ArrowRight />
              </button>
              <button className="flex-1 h-14 bg-white border-2 border-[#2563EB] text-[#2563EB] hover:bg-blue-50/50 font-black rounded-2xl transition-all text-[15px]">
                 View Policy
              </button>
           </div>
           <p className="text-[12px] font-black text-[#64748B] text-center italic tracking-tight">
              Eligible since March 2023. Waiting period completed.
           </p>
        </div>
      </div>
    </div>
  );
};

const ExpansionArea: React.FC<ExpansionAreaProps> = ({ 
  state, 
  selectedAppId,
  onConfirm 
}) => {
  const [showCard, setShowCard] = useState(false);
  const app = APPS.find(a => a.id === selectedAppId) || APPS[0];

  useEffect(() => {
    if (state === 'results' || state === 'confirmed') {
      setShowCard(false);
    }
  }, [state]);

  if (!state) return null;

  const renderResults = () => {
    let aiMessage = "";
    let resultComponent = null;

    if (selectedAppId === 'claims') {
      aiMessage = "I've pulled your active claim file. It is currently moving through the document verification phase with our medical audit team.";
      resultComponent = <ClaimsTrackingCard onConfirm={onConfirm} />;
    } else if (selectedAppId === 'policy') {
      aiMessage = "I've checked your policy schedule. Your Family Floater plan includes comprehensive coverage for maternity expenses.";
      resultComponent = <PolicyCoverageCard onConfirm={onConfirm} />;
    } else {
      aiMessage = "I've found a top-rated matching provider. Dr. Sharma at Ruby Hall Clinic is a highly recommended specialist in our network.";
      resultComponent = (
        <div className="w-full max-w-[540px] animate-dropdown">
          <div style={{ backgroundColor: app.colors.tint, borderLeftColor: app.colors.primary }} className="premium-card border-l-4 rounded-[28px] overflow-hidden mb-6 bg-white shadow-xl shadow-teal-900/5">
            <div className="p-8">
              <div className="flex items-start gap-8">
                <div style={{ backgroundColor: app.colors.primary }} className="w-16 h-20 rounded-[24px] flex flex-col shrink-0 overflow-hidden border border-black/5 shadow-md">
                  <div className="bg-black/20 h-6 w-full flex items-center justify-center text-[10px] font-black uppercase text-white tracking-[0.2em]">JAN</div>
                  <div className="flex-1 flex flex-col items-center justify-center py-1">
                    <span className="text-[32px] font-black text-white leading-none">22</span>
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="text-[24px] font-black text-[#111827] truncate leading-none">{MOCK_APPOINTMENTS[0].doctorName}</h4>
                    <div style={{ backgroundColor: app.colors.hover, color: app.colors.primary }} className="flex items-center gap-1.5 px-3 py-1.5 rounded-2xl border border-[#E5E7EB]">
                       <Icons.Star />
                       <span className="text-[13px] font-black">{MOCK_APPOINTMENTS[0].rating}</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-3">
                    <div style={{ color: app.colors.primary }} className="flex items-center gap-2 text-[15px] font-black">
                      <Icons.Calendar /> <span>{MOCK_APPOINTMENTS[0].dateTime}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[15px] text-[#6B7280] font-medium">
                      <Icons.Location /> <span className="truncate">{MOCK_APPOINTMENTS[0].location}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <div className="px-8 py-5 bg-white/40 border-t border-[#F1F5F9] flex items-center justify-between">
               <span className="text-[12px] font-black text-[#6B7280] uppercase tracking-[0.15em]">{MOCK_APPOINTMENTS[0].specialty}</span>
               <div className="flex items-center gap-2">
                  <div style={{ backgroundColor: app.colors.primary }} className="w-2 h-2 rounded-full"></div>
                  <span style={{ color: app.colors.primary }} className="text-[12px] font-black uppercase tracking-[0.15em]">Cashless Active</span>
               </div>
            </div>
          </div>
          <div className="flex gap-4">
            <button onClick={onConfirm} style={{ backgroundColor: app.colors.primary }} className="flex-[1.6] h-14 text-white font-black rounded-2xl transition-all hover:brightness-110 shadow-xl shadow-teal-900/10">
              Confirm Booking
            </button>
            <button style={{ borderColor: app.colors.primary, color: app.colors.primary }} className="flex-1 h-14 bg-white border-2 font-black rounded-2xl transition-all hover:bg-teal-50/30">
              Find Others
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="expansion-content pt-4 pb-4 max-w-[820px] mx-auto">
        <div className="flex gap-8">
          <ChatAvatar color={app.colors.primary} />
          <div className="flex-1">
            <div className="text-[19px] leading-relaxed text-[#4B5563] mb-10 font-medium tracking-tight min-h-[3em]">
              <TypewriterText text={aiMessage} onComplete={() => setShowCard(true)} />
            </div>
            {showCard && resultComponent}
          </div>
        </div>
      </div>
    );
  };

  const renderConfirmed = () => {
     const aiMessage = "Confirmed. Your request has been securely updated in our backend systems and a summary is now available on your dashboard.";
     return (
        <div className="expansion-content py-6 max-w-[660px] mx-auto">
          <div className="flex gap-6 mb-10">
            <ChatAvatar color={app.colors.primary} />
            <div className="flex-1">
               <div className="text-[19px] leading-relaxed text-[#111827] font-bold tracking-tight">
                 <TypewriterText text={aiMessage} onComplete={() => setShowCard(true)} />
              </div>
            </div>
          </div>
          {showCard && (
            <div className="w-full max-w-[500px] ml-[72px] bg-white border border-[#E5E7EB] rounded-[32px] overflow-hidden shadow-2xl animate-dropdown">
               <div style={{ backgroundColor: app.colors.primary }} className="px-8 py-5 flex justify-between items-center text-white">
                 <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                       <Icons.Check />
                    </div>
                    <span className="text-[13px] font-black uppercase tracking-widest">Update Successful</span>
                 </div>
                 <span className="text-[11px] font-black opacity-80 uppercase tracking-widest">Live Sync</span>
               </div>
               <div className="p-12 text-center">
                  <div style={{ color: app.colors.primary }} className="text-6xl mb-6">
                    {selectedAppId === 'hospital' ? '📅' : selectedAppId === 'claims' ? '🔍' : '🛡️'}
                  </div>
                  <h3 className="text-[26px] font-black text-[#111827] mb-3 leading-none">All set!</h3>
                  <p className="text-[#6B7280] font-medium text-[16px] leading-relaxed">Your account has been synced with the latest provider and policy data.</p>
               </div>
            </div>
          )}
        </div>
     );
  };

  return (
    <div className="border-t border-[#F1F5F9] bg-white px-12 py-12 max-h-[85vh] overflow-y-auto rounded-b-[40px]">
      {state === 'loading' && (
        <div className="flex flex-col items-center justify-center py-28 gap-6">
          <div style={{ borderTopColor: app.colors.primary }} className="w-16 h-16 rounded-full border-[3px] border-[#F1F5F9] animate-spinner"></div>
          <p className="text-[14px] font-black text-[#6B7280] tracking-[0.25em] uppercase">Authenticating request...</p>
        </div>
      )}
      {state === 'results' && renderResults()}
      {state === 'confirmed' && renderConfirmed()}
    </div>
  );
};

export default ExpansionArea;