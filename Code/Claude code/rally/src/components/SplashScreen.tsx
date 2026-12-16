import { motion } from 'motion/react';
import tennisBg from '../assets/images/tennis_court_bg_1782975472536.jpg';

export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  return (
    <div 
      className="relative flex flex-col justify-end h-full w-full bg-cover bg-center bg-no-repeat p-6"
      style={{ backgroundImage: `url(${tennisBg})` }}
    >
      <div className="absolute inset-0 bg-black/30 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
      
      <div className="relative z-10 flex flex-col items-center text-center pb-8">
        <div className="flex items-center gap-2 mb-6 bg-black/20 backdrop-blur-sm px-4 py-1.5 rounded-full border border-white/20">
          <div className="flex -space-x-2">
            <div className="w-6 h-6 rounded-full bg-gray-300 border border-white overflow-hidden">
               <img src="https://i.pravatar.cc/100?img=1" alt="avatar" />
            </div>
            <div className="w-6 h-6 rounded-full bg-gray-300 border border-white overflow-hidden">
               <img src="https://i.pravatar.cc/100?img=5" alt="avatar" />
            </div>
          </div>
          <span className="text-white text-xs font-bold tracking-wider">FIND YOUR SPORT MATES</span>
        </div>

        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="mb-6"
        >
          <h1 className="text-[3.5rem] leading-[1.1] font-black text-white font-display uppercase drop-shadow-xl">
            Play<br/>Beyond<br/>The Game
          </h1>
        </motion.div>
        
        <p className="text-white/90 font-medium text-sm px-4 mb-8">
          Connect with athletes nearby, schedule sessions, and enjoy every match together.
        </p>

        <div className="flex gap-2 mb-8">
          <div className="w-6 h-1.5 bg-white rounded-full"></div>
          <div className="w-2 h-1.5 bg-white/30 rounded-full"></div>
          <div className="w-2 h-1.5 bg-white/30 rounded-full"></div>
        </div>

        <button
          onClick={onComplete}
          className="w-full h-[60px] bg-white text-gray-900 rounded-full font-bold text-lg flex items-center justify-center transition-transform active:scale-[0.98]"
        >
          Continue
        </button>
      </div>
    </div>
  );
}
