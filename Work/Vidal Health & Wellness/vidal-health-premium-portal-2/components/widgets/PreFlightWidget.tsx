import React from 'react';

interface Props {
  isActive: boolean;
  onStart: () => void;
  isCompleted: boolean;
}

const PreFlightWidget: React.FC<Props> = ({ isActive, onStart, isCompleted }) => {
  if (isCompleted) return null;

  return (
    <div className="bg-white p-8 rounded-2xl shadow-soft animate-slide-up">
      <div className="flex items-center gap-4 mb-8">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 text-white flex items-center justify-center text-2xl shadow-lg shadow-blue-200">📋</div>
        <div>
           <h3 className="text-xl font-bold text-neutral-800">Before we start</h3>
           <p className="text-sm text-neutral-500 font-medium">Please ensure you have these documents ready</p>
        </div>
      </div>
      
      <div className="space-y-3 mb-8">
         {[
            { name: 'Discharge Summary', desc: 'Issued by hospital upon discharge' },
            { name: 'Hospital Final Bill', desc: 'Detailed breakdown of charges' },
            { name: 'Payment Receipts', desc: 'Proof of payment (Card/Cash slips)' }
         ].map((item, i) => (
           <div key={i} className="bg-neutral-50 p-4 rounded-xl flex items-center border border-neutral-100 hover:border-blue-200 transition-colors group cursor-default">
              <div className="w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center mr-4 text-green-500 font-bold border border-neutral-100 group-hover:scale-110 transition-transform">✓</div>
              <div>
                 <div className="font-bold text-neutral-800">{item.name}</div>
                 <div className="text-xs text-neutral-400">{item.desc}</div>
              </div>
           </div>
         ))}
      </div>

      <button 
        onClick={onStart}
        className="w-full py-4 bg-medical text-white rounded-xl font-bold text-lg shadow-lg shadow-medical/30 hover:shadow-xl hover:-translate-y-0.5 transition-all flex items-center justify-center gap-2 group"
      >
        <span>I have these ready</span>
        <span className="group-hover:translate-x-1 transition-transform">→</span>
      </button>
      
      <p className="text-center text-xs text-neutral-400 mt-4 font-medium cursor-pointer hover:text-medical transition-colors">Don't have everything? Save as draft</p>
    </div>
  );
};

export default PreFlightWidget;