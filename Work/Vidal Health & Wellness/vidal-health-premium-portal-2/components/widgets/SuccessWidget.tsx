import React, { useEffect } from 'react';

interface Props {
  isActive: boolean;
}

const SuccessWidget: React.FC<Props> = ({ isActive }) => {
  useEffect(() => {
    if (isActive && window.confetti) {
       window.confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#00B894', '#667eea', '#f093fb']
       });
    }
  }, [isActive]);

  return (
    <div className="bg-gradient-to-br from-medical to-teal-600 p-1 rounded-2xl shadow-xl animate-scale-in text-center relative overflow-hidden">
      <div className="bg-white rounded-[14px] p-8 overflow-hidden relative">
         {/* Ticket Perforation Simulation */}
         <div className="absolute -left-3 top-1/2 w-6 h-6 bg-neutral-100 rounded-full"></div>
         <div className="absolute -right-3 top-1/2 w-6 h-6 bg-neutral-100 rounded-full"></div>
         <div className="absolute top-1/2 left-4 right-4 border-b-2 border-dashed border-neutral-200"></div>

         {/* Top Section */}
         <div className="pb-10">
            <div className="w-20 h-20 bg-green-100 rounded-full mx-auto flex items-center justify-center text-4xl mb-4 shadow-sm animate-scale-in">
              🎉
            </div>
            <h2 className="text-3xl font-black text-neutral-800 mb-2">Claim Submitted!</h2>
            <p className="text-neutral-500">We've received your request.</p>
         </div>

         {/* Bottom Section */}
         <div className="pt-10">
            <div className="bg-neutral-50 border border-neutral-200 rounded-xl p-4 mb-6 text-left flex justify-between items-center">
               <div>
                  <p className="text-xs text-neutral-400 uppercase font-bold tracking-wider">Claim ID</p>
                  <p className="text-xl font-mono font-bold text-neutral-800 tracking-widest">CLM-8892</p>
               </div>
               <div className="text-right">
                  <p className="text-xs text-neutral-400 uppercase font-bold tracking-wider">Estimated Date</p>
                  <p className="text-sm font-bold text-neutral-800">18 Nov 2024</p>
               </div>
            </div>

            <h4 className="font-bold text-left mb-4 text-sm uppercase text-neutral-400">What's Next?</h4>
            <div className="space-y-4 relative pl-4 border-l-2 border-neutral-100 text-left">
                <div className="relative">
                   <div className="absolute -left-[21px] top-1.5 w-3 h-3 bg-medical rounded-full border-2 border-white shadow-sm"></div>
                   <p className="font-bold text-sm text-neutral-800">Initial Review</p>
                   <p className="text-xs text-neutral-500">Usually takes 24 Hours</p>
                </div>
                <div className="relative opacity-50">
                   <div className="absolute -left-[21px] top-1.5 w-3 h-3 bg-neutral-200 rounded-full border-2 border-white"></div>
                   <p className="font-bold text-sm text-neutral-800">Amount Disbursement</p>
                   <p className="text-xs text-neutral-500">Usually takes 3 Days</p>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-8">
               <button className="py-3 px-4 rounded-xl border border-neutral-200 text-neutral-600 font-bold hover:bg-neutral-50 text-sm">Download Receipt</button>
               <button className="py-3 px-4 rounded-xl bg-medical text-white font-bold hover:bg-teal-600 shadow-lg shadow-medical/30 text-sm">Track Status</button>
            </div>
         </div>
      </div>
    </div>
  );
};

export default SuccessWidget;