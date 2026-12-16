
import React from 'react';

interface HeroProps {
  isExpanded: boolean;
}

export const Hero: React.FC<HeroProps> = ({ isExpanded }) => {
  return (
    <section className={`relative pt-16 pb-24 sm:pb-28 text-center transition-all duration-500 ${isExpanded ? 'bg-teal-600' : 'bg-gradient-to-br from-teal-500 to-teal-400'}`}>
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl sm:text-4xl satoshi-bold text-white mb-3 animate-in fade-in slide-in-from-bottom-2 duration-700">
          Hello, Shantanu!
        </h1>
        <p className="text-lg sm:text-xl text-teal-50 satoshi-medium opacity-90">
          What can we help you find today?
        </p>
      </div>
      
      {/* Subtle decorative circles */}
      <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full -translate-x-1/2 -translate-y-1/2 blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-300/10 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl"></div>
    </section>
  );
};
