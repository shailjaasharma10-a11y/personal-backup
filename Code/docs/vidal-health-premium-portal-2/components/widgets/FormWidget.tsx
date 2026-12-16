import React, { useState } from 'react';
import { ExtractedData } from '../../types';

interface Props {
  isActive: boolean;
  data: ExtractedData;
  onSubmit: () => void;
  isCompleted: boolean;
}

const FormWidget: React.FC<Props> = ({ isActive, data, onSubmit, isCompleted }) => {
  const [localData, setLocalData] = useState(data);

  if (isCompleted) {
    return (
       <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-200 flex items-center justify-between opacity-70">
          <div className="flex items-center gap-3">
             <div className="bg-purple-100 text-purple-600 p-2 rounded-lg text-xl">📝</div>
             <span className="font-medium text-sm text-neutral-600">Claim details submitted</span>
          </div>
          <button className="text-xs text-purple-600 font-bold uppercase tracking-wide">View</button>
       </div>
    );
  }

  const handleChange = (field: keyof ExtractedData, value: string | number) => {
    setLocalData(prev => ({...prev, [field]: value}));
  };

  return (
    <div className="bg-white p-6 rounded-2xl shadow-soft animate-slide-up relative overflow-hidden">
      
      <div className="flex justify-between items-center mb-6">
        <div>
           <h3 className="text-lg font-bold text-neutral-800">Review & Submit</h3>
           <p className="text-xs text-neutral-400 mt-1">Please ensure all details match your documents</p>
        </div>
        <button 
          className="group flex items-center gap-2 px-4 py-2 rounded-full transition-all border shadow-sm bg-white border-neutral-200 hover:border-medical text-neutral-600 hover:shadow-md cursor-default"
          title="Voice fill coming soon"
        >
          <span className="text-lg text-neutral-400 group-hover:text-medical">🎤</span>
          <span className="text-xs font-bold hidden md:block">Fill by Voice</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
        {[
           { label: 'Patient Name', field: 'patientName', icon: '👤', type: 'text' },
           { label: 'Policy Number', field: 'policyNo', icon: '🛡️', type: 'text', readOnly: true },
           { label: 'Hospital', field: 'hospital', icon: '🏥', type: 'text', full: true },
           { label: 'Admission Date', field: 'admissionDate', icon: '📅', type: 'date' },
           { label: 'Discharge Date', field: 'dischargeDate', icon: '📅', type: 'date' },
           { label: 'Diagnosis', field: 'diagnosis', icon: '🩺', type: 'text', full: true },
        ].map((item: any) => (
           <div key={item.field} className={`space-y-1.5 ${item.full ? 'col-span-2' : ''}`}>
               <label className="text-[10px] font-bold text-neutral-500 uppercase tracking-wider ml-1">{item.label}</label>
               <div className="relative group">
                  <div className="absolute left-4 top-3.5 text-neutral-400 group-focus-within:text-medical transition-colors text-lg">{item.icon}</div>
                  <input 
                    type={item.type}
                    value={localData[item.field as keyof ExtractedData]} 
                    onChange={e => handleChange(item.field as keyof ExtractedData, e.target.value)}
                    readOnly={item.readOnly}
                    className={`w-full pl-12 pr-4 py-3.5 bg-neutral-50 border border-neutral-200 rounded-xl focus:ring-4 focus:ring-medical/10 focus:border-medical outline-none font-medium text-neutral-700 transition-all ${item.readOnly ? 'opacity-60 cursor-not-allowed bg-neutral-100' : 'hover:bg-white hover:shadow-sm'}`}
                  />
                  {!item.readOnly && <div className="absolute right-4 top-4 text-green-500 opacity-0 group-focus-within:opacity-100 transition-opacity bg-green-50 rounded-full p-0.5">✓</div>}
               </div>
           </div>
        ))}
      </div>

      <button 
        onClick={onSubmit}
        className="w-full py-4 bg-gradient-to-r from-medical to-teal-500 text-white rounded-xl font-bold text-lg shadow-lg hover:shadow-glow hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group relative overflow-hidden"
      >
        <span className="relative z-10 flex items-center gap-2">
           Submit Claim
           <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 group-hover:translate-x-1 transition-transform" viewBox="0 0 20 20" fill="currentColor">
             <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
           </svg>
        </span>
        <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300"></div>
      </button>
    </div>
  );
};

export default FormWidget;