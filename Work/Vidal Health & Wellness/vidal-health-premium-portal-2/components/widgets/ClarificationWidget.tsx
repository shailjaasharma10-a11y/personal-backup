import React from 'react';

interface Props {
  isActive: boolean;
  onSelect: (choice: string) => void;
  isCompleted: boolean;
}

const ClarificationWidget: React.FC<Props> = ({ isActive, onSelect, isCompleted }) => {
  if (isCompleted) return null;

  const options = [
    {
       title: 'File a new claim',
       desc: 'For recent hospitalization or OPD',
       icon: '📝',
       time: '~5 min',
       color: 'bg-blue-50 text-blue-600 border-blue-100 hover:border-blue-300'
    },
    {
       title: 'Check claim status',
       desc: 'Track existing requests',
       icon: '🔍',
       time: 'Instant',
       color: 'bg-purple-50 text-purple-600 border-purple-100 hover:border-purple-300'
    },
    {
       title: 'Update Policy',
       desc: 'Add members or change details',
       icon: '🛡️',
       time: '~2 min',
       color: 'bg-orange-50 text-orange-600 border-orange-100 hover:border-orange-300'
    }
  ];

  return (
    <div className={`animate-slide-up ${isActive ? '' : 'opacity-50 pointer-events-none'}`}>
      <div className="flex items-center gap-3 mb-6">
         <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-2xl">🤖</div>
         <div>
            <h3 className="text-lg font-bold text-neutral-800">How can I help you today?</h3>
            <p className="text-sm text-neutral-500">Select an option to get started</p>
         </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {options.map((opt) => (
          <button 
            key={opt.title}
            onClick={() => onSelect(opt.title)}
            className={`
               relative text-left p-6 rounded-2xl border transition-all duration-300 group hover:-translate-y-1 hover:shadow-lg bg-white
               ${opt.color.replace('bg-', 'hover:bg-opacity-50 ')}
            `}
          >
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl mb-4 ${opt.color}`}>
               {opt.icon}
            </div>
            <h4 className="font-bold text-neutral-800 text-lg mb-1">{opt.title}</h4>
            <p className="text-sm text-neutral-500 font-medium leading-relaxed mb-4">{opt.desc}</p>
            <div className="flex items-center justify-between pt-4 border-t border-neutral-100">
               <span className="text-xs font-bold text-neutral-400 bg-neutral-100 px-2 py-1 rounded">⏱ {opt.time}</span>
               <span className="text-neutral-300 group-hover:translate-x-1 transition-transform">→</span>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
};

export default ClarificationWidget;