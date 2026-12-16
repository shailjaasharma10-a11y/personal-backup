import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowRight } from 'lucide-react';
import slide1Bg from '../assets/images/indian_event_networking_1782979262259.jpg';
import slide3Bg from '../assets/images/indian_colleagues_socializing_1782979280527.jpg';
import avatar1 from '../assets/images/indian_woman_avatar_1782984893713.jpg';
import avatar2 from '../assets/images/indian_man_avatar_1782984912882.jpg';

const SLIDES = [
  {
    title: 'Discover Events',
    description: 'Find exciting events happening around you, from professional meetups to casual get-togethers.',
    image: slide1Bg,
    video: 'https://cdn.pixabay.com/video/2023/10/22/186001-876938920_large.mp4',
    tagText: 'FIND YOUR TRIBE'
  },
  {
    title: 'Corporate Socializing',
    description: 'Build genuine friendships beyond the desk. Join communities and start socializing today.',
    image: slide3Bg,
    video: 'https://cdn.pixabay.com/video/2020/05/25/40141-424759084_large.mp4',
    tagText: 'FIND YOUR MATES'
  }
];

export default function OnboardingCarouselScreen({ onNext }: { onNext: () => void }) {
  const [currentIndex, setCurrentIndex] = useState(0);

  const handleNext = () => {
    if (currentIndex < SLIDES.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      onNext();
    }
  };

  return (
    <div className="relative flex flex-col justify-end h-full w-full bg-black overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-black"
        >
          <video 
            autoPlay 
            loop 
            muted 
            playsInline 
            poster={SLIDES[currentIndex].image} 
            src={SLIDES[currentIndex].video}
            className="w-full h-full object-cover opacity-80"
          />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />

      <div className="relative z-10 p-8 pb-12 flex flex-col items-center text-center">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ x: 50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -50, opacity: 0 }}
            transition={{ duration: 0.3 }}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.2}
            onDragEnd={(e, { offset }) => {
              if (offset.x < -50) {
                handleNext();
              } else if (offset.x > 50 && currentIndex > 0) {
                setCurrentIndex(currentIndex - 1);
              }
            }}
            className="w-full cursor-grab active:cursor-grabbing flex flex-col items-center"
          >
            <div className="bg-[#3D4B2D]/90 backdrop-blur-sm border border-white/10 rounded-full py-1.5 px-2 pr-5 flex items-center gap-3 mb-6 shadow-xl pointer-events-none">
              <div className="flex -space-x-2">
                <img src={avatar1} className="w-8 h-8 rounded-full border border-[#3D4B2D] object-cover" alt="User" />
                <img src={avatar2} className="w-8 h-8 rounded-full border border-[#3D4B2D] object-cover" alt="User" />
              </div>
              <span className="text-white font-bold text-sm tracking-wide">
                {SLIDES[currentIndex].tagText}
              </span>
            </div>

            <h2 className="text-4xl font-display font-black text-white mb-4 tracking-tight select-none">
              {SLIDES[currentIndex].title}
            </h2>
            <p className="text-white/80 font-medium text-[15px] leading-relaxed mb-10 max-w-[95%] mx-auto select-none">
              {SLIDES[currentIndex].description}
            </p>
          </motion.div>
        </AnimatePresence>

        <div className="flex items-center gap-3 mb-10">
          {SLIDES.map((_, idx) => (
            <div 
              key={idx} 
              className={`h-2 rounded-full transition-all duration-300 ${idx === currentIndex ? 'w-8 bg-[var(--color-brand-green)]' : 'w-2 bg-white/30'}`}
            />
          ))}
        </div>

        <button
          onClick={handleNext}
          className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[16px] flex items-center justify-center shadow-[0_8px_16px_rgba(91,107,69,0.2)] transition-transform active:scale-[0.98] tracking-wide"
        >
          {currentIndex === SLIDES.length - 1 ? 'Get Started' : 'Next'}
          <ArrowRight size={20} className="ml-2" />
        </button>
      </div>
    </div>
  );
}
