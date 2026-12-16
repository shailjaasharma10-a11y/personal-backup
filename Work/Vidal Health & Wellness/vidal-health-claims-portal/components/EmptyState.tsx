
import React from 'react';
import { AlertCircle, ShieldCheck, Zap, ChevronRight, PieChart } from 'lucide-react';

export const EmptyState: React.FC = () => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      
      {/* Column 1: Pending Actions */}
      <div className="space-y-4">
        <h3 className="text-xs satoshi-bold text-gray-400 uppercase tracking-widest pl-1">Pending Actions</h3>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-orange-100 relative overflow-hidden group hover:shadow-md transition-all">
          <div className="absolute top-0 right-0 w-24 h-24 bg-orange-50 rounded-full translate-x-1/2 -translate-y-1/2 -z-0 opacity-50"></div>
          
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-orange-600 mb-3">
              <AlertCircle size={18} />
              <span className="satoshi-bold text-sm">Action Required</span>
            </div>
            <h4 className="satoshi-bold text-gray-900 mb-1">Complete Father's claim</h4>
            <p className="text-sm text-gray-500 satoshi-regular mb-4">Missing: Discharge summary & KYC</p>
            <button className="flex items-center gap-2 py-2.5 px-4 bg-orange-600 text-white rounded-xl text-sm satoshi-bold hover:bg-orange-700 transition-colors shadow-sm shadow-orange-200">
              Upload Now <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Column 2: Status Overview */}
      <div className="space-y-4">
        <h3 className="text-xs satoshi-bold text-gray-400 uppercase tracking-widest pl-1">Your Status</h3>
        <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-100 flex flex-col justify-between hover:shadow-md transition-all h-[184px]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-teal-50 rounded-full flex items-center justify-center text-teal-600">
                <PieChart size={20} />
              </div>
              <div>
                <p className="text-xs text-gray-400 satoshi-medium">OPD Balance</p>
                <p className="text-xl text-gray-900 satoshi-bold">₹5,000 <span className="text-xs text-gray-400 font-normal">left</span></p>
              </div>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-3 border-t border-gray-50 pt-4 mt-auto">
            <div>
              <p className="text-[10px] text-gray-400 uppercase satoshi-bold tracking-wider">Coverage</p>
              <div className="flex items-center gap-1.5 mt-1">
                <ShieldCheck size={12} className="text-teal-500" />
                <span className="text-sm satoshi-bold text-gray-700">Full Cover</span>
              </div>
            </div>
            <div>
              <p className="text-[10px] text-gray-400 uppercase satoshi-bold tracking-wider">Policy</p>
              <div className="flex items-center gap-1.5 mt-1">
                <div className="w-2 h-2 rounded-full bg-green-500"></div>
                <span className="text-sm satoshi-bold text-gray-700">Active (2025)</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Column 3: Quick Actions */}
      <div className="space-y-4">
        <h3 className="text-xs satoshi-bold text-gray-400 uppercase tracking-widest pl-1">Quick Actions</h3>
        <div className="grid grid-cols-1 gap-3">
          <QuickActionButton 
            icon={<ShieldCheck size={18} className="text-blue-500" />}
            label="Check Coverage"
          />
          <QuickActionButton 
            icon={<Zap size={18} className="text-purple-500" />}
            label="Find Hospital"
          />
          <QuickActionButton 
            icon={<PieChart size={18} className="text-teal-500" />}
            label="View All Claims"
          />
        </div>
      </div>

    </div>
  );
};

const QuickActionButton: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <button className="flex items-center justify-between px-4 py-4 bg-white border border-gray-100 rounded-xl hover:bg-gray-50 hover:border-teal-200 transition-all group">
    <div className="flex items-center gap-3">
      <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">{icon}</div>
      <span className="satoshi-bold text-gray-700 group-hover:text-teal-600 transition-colors">{label}</span>
    </div>
    <ChevronRight size={16} className="text-gray-300 group-hover:text-teal-500" />
  </button>
);
