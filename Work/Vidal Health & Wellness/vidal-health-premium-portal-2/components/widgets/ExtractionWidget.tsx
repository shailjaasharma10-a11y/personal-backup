import React from 'react';
import { ExtractedData } from '../../types';
import { USER_POLICY } from '../../constants';

interface Props {
  isActive: boolean;
  data: ExtractedData;
  onConfirm: () => void;
  isCompleted: boolean;
}

const ExtractionWidget: React.FC<Props> = ({ isActive, data, onConfirm, isCompleted }) => {
  // Deep Policy Logic
  const isRoomRentExceeded = data.roomCharges / 4 > USER_POLICY.coverageDetails.roomRentLimit; 
  const isNetworkHospital = USER_POLICY.coverageDetails.networkHospitals.includes(data.hospital);
  const copayAmount = data.amount * 0.10; // 10% Co-pay logic
  const payableAmount = data.amount - copayAmount;

  if (isCompleted) {
    return (
       <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-200 flex items-center justify-between opacity-70 hover:opacity-100 transition-opacity">
          <div className="flex items-center gap-3">
             <div className="bg-blue-100 text-blue-600 p-2 rounded-lg text-xl">✨</div>
             <div>
                <span className="font-bold text-sm text-neutral-800 block">Verification complete</span>
                <span className="text-xs text-neutral-500">Amount verified: ₹{data.amount.toLocaleString()}</span>
             </div>
          </div>
          <button className="text-xs text-blue-600 font-bold uppercase tracking-wide bg-blue-50 px-3 py-1 rounded-full">View</button>
       </div>
    );
  }

  return (
    <div className="bg-white p-6 rounded-2xl shadow-soft animate-slide-up border-t-4 border-trust relative overflow-hidden">
      <div className="absolute top-0 right-0 p-4 opacity-10 text-9xl">✨</div>
      
      <div className="flex justify-between items-start mb-6 relative z-10">
        <div>
          <h3 className="text-lg font-bold text-neutral-800 flex items-center gap-2">
            AI Extraction Analysis
          </h3>
          <p className="text-sm text-neutral-500 mt-1">Validated against <strong>{USER_POLICY.plan}</strong></p>
        </div>
        <div className="flex flex-col items-end">
           <span className="bg-green-100 text-green-700 text-xs font-bold px-3 py-1 rounded-full mb-1 shadow-sm">98% Confidence</span>
        </div>
      </div>

      <div className="bg-neutral-50 rounded-xl p-1 mb-6 shadow-inner border border-neutral-200">
        {/* Policy Check Table */}
        <div className="divide-y divide-neutral-200">
          
          {/* Room Rent Row */}
          <div className="p-4 bg-white m-1 rounded-lg shadow-sm border border-neutral-100">
            <div className="flex justify-between items-center mb-1">
               <span className="text-sm font-bold text-neutral-700">Room Rent (4 Days)</span>
               <span className="font-mono font-bold">₹{data.roomCharges.toLocaleString()}</span>
            </div>
            {isRoomRentExceeded ? (
               <div className="text-xs bg-red-50 text-red-600 p-2 rounded mt-2 flex items-start gap-2">
                  <span>⚠️</span>
                  <span>Exceeds policy limit of ₹{USER_POLICY.coverageDetails.roomRentLimit}/day. You may have to pay the difference.</span>
               </div>
            ) : (
               <div className="text-[10px] text-green-600 font-bold flex items-center gap-1 mt-1">
                  <span>✓</span> Within limit (₹{USER_POLICY.coverageDetails.roomRentLimit}/day)
               </div>
            )}
          </div>

          {/* Hospital Row */}
          <div className="p-4 bg-white m-1 rounded-lg shadow-sm border border-neutral-100">
            <div className="flex justify-between items-center mb-1">
               <span className="text-sm font-bold text-neutral-700">Hospital Network</span>
               <span className="font-bold text-neutral-800">{data.hospital}</span>
            </div>
             {isNetworkHospital ? (
                <div className="flex items-center text-green-700 text-xs font-bold bg-green-50 px-2 py-1 rounded w-fit mt-1">
                   ✓ Cashless Available
                </div>
             ) : (
                <div className="flex items-center text-orange-700 text-xs font-bold bg-orange-50 px-2 py-1 rounded w-fit mt-1">
                   ⚠️ Reimbursement Only
                </div>
             )}
          </div>

          {/* Copay & Total Row */}
          <div className="p-4 m-1">
             <div className="flex justify-between items-center text-sm mb-2 opacity-60">
                <span>Subtotal</span>
                <span>₹{data.amount.toLocaleString()}</span>
             </div>
             <div className="flex justify-between items-center text-sm mb-2 text-orange-600">
                <span>Co-pay (10%)</span>
                <span>- ₹{copayAmount.toLocaleString()}</span>
             </div>
             <div className="h-px bg-neutral-200 my-2"></div>
             <div className="flex justify-between items-end">
                <div>
                   <span className="text-lg font-black text-neutral-800 block">Claimable Amount</span>
                   <span className="text-[10px] text-neutral-400">Remaining Yearly Coverage: ₹{(USER_POLICY.coverageDetails.remainingAmount - payableAmount).toLocaleString()}</span>
                </div>
                <span className="text-2xl font-black text-medical">₹{payableAmount.toLocaleString()}</span>
             </div>
          </div>

        </div>
      </div>

      <div className="flex gap-3">
        <button className="flex-1 py-3 border border-neutral-200 text-neutral-600 rounded-xl font-bold hover:bg-neutral-50 transition-colors flex items-center justify-center gap-2">
          <span>✏️</span> Edit Manually
        </button>
        <button 
          onClick={onConfirm}
          className="flex-1 py-3 bg-neutral-800 text-white rounded-xl font-bold hover:bg-neutral-900 transition-colors shadow-lg flex items-center justify-center gap-2 hover:shadow-xl hover:-translate-y-0.5 transform"
        >
          <span>✓</span> Confirm & Proceed
        </button>
      </div>
    </div>
  );
};

export default ExtractionWidget;