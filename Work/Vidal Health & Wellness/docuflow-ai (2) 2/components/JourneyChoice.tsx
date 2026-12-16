
import React from 'react';
import { Sparkles, Zap, ArrowRight, ShieldCheck, HeartHandshake, Settings } from 'lucide-react';
import { motion } from 'framer-motion';
import { JourneyMode } from '../types';

interface JourneyChoiceProps {
  onSelect: (mode: JourneyMode) => void;
}

export const JourneyChoice: React.FC<JourneyChoiceProps> = ({ onSelect }) => {
  return (
    <div className="w-full max-w-4xl mx-auto py-12 px-4">
      <div className="text-center mb-16">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 bg-[#153D3D]/5 rounded-full text-[#153D3D]/60 text-xs font-bold uppercase tracking-widest mb-6"
        >
          <Sparkles size={14} />
          Choose your experience
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="text-5xl font-light text-[#153D3D] tracking-tight mb-4"
        >
          How should we handle this claim?
        </motion.h2>
        <motion.p 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-lg text-[#153D3D]/50 max-w-xl mx-auto"
        >
          Whether you want a guided walkthrough or a streamlined power-user flow, our AI adapts to you.
        </motion.p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Assisted Flow Card */}
        <motion.button
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => onSelect('ASSISTED')}
          className="relative group text-left bg-white rounded-[2.5rem] p-10 border border-[#153D3D]/5 shadow-xl shadow-[#153D3D]/5 hover:shadow-2xl hover:shadow-[#153D3D]/10 transition-all duration-500 overflow-hidden"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#153D3D] text-white flex items-center justify-center mb-8 shadow-xl shadow-[#153D3D]/20 group-hover:rotate-6 transition-transform">
            <HeartHandshake size={32} />
          </div>
          <h3 className="text-3xl font-bold text-[#153D3D] mb-4">Assisted Guidance</h3>
          <p className="text-[#153D3D]/60 leading-relaxed mb-8">
            Best for complex claims. Our AI explains every deduction, highlights missing info, and guides you through policy nuances in simple language.
          </p>
          <ul className="space-y-3 mb-10">
            <FeatureItem text="Real-time policy insights" />
            <FeatureItem text="Proactive issue detection" />
            <FeatureItem text="Step-by-step humanized help" />
          </ul>
          <div className="flex items-center gap-2 font-bold text-[#153D3D] group-hover:gap-4 transition-all">
            Start Guided Journey <ArrowRight size={18} />
          </div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#153D3D]/5 rounded-bl-full opacity-50 group-hover:scale-110 transition-transform"></div>
        </motion.button>

        {/* Self Driven Card */}
        <motion.button
          whileHover={{ y: -8, scale: 1.02 }}
          onClick={() => onSelect('SELF')}
          className="relative group text-left bg-[#FAF9F6] rounded-[2.5rem] p-10 border border-[#153D3D]/5 hover:bg-white hover:shadow-2xl hover:shadow-[#153D3D]/10 transition-all duration-500 overflow-hidden"
        >
          <div className="w-16 h-16 rounded-2xl bg-[#153D3D]/5 text-[#153D3D] flex items-center justify-center mb-8 group-hover:bg-[#153D3D] group-hover:text-white transition-colors group-hover:-rotate-6">
            <Settings size={32} />
          </div>
          <h3 className="text-3xl font-bold text-[#153D3D] mb-4">Direct Workflow</h3>
          <p className="text-[#153D3D]/60 leading-relaxed mb-8">
            Designed for speed. A structured, efficient flow for straightforward claims or experienced users who know their policy inside out.
          </p>
          <ul className="space-y-3 mb-10">
            <FeatureItem text="Clean, minimal interface" />
            <FeatureItem text="High-speed data extraction" />
            <FeatureItem text="Self-service adjudication" />
          </ul>
          <div className="flex items-center gap-2 font-bold text-[#153D3D]/40 group-hover:text-[#153D3D] group-hover:gap-4 transition-all">
            Start Direct Workflow <ArrowRight size={18} />
          </div>
        </motion.button>
      </div>
    </div>
  );
};

const FeatureItem = ({ text }: { text: string }) => (
  <li className="flex items-center gap-3 text-xs font-bold text-[#153D3D]/40 uppercase tracking-widest">
    <div className="w-1.5 h-1.5 rounded-full bg-[#153D3D]/20"></div>
    {text}
  </li>
);
