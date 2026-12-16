import { useState } from 'react';
import { motion, useAnimation, useMotionValue, useTransform, AnimatePresence } from 'motion/react';
import { Dumbbell, Gamepad2, Compass, Heart, BookOpen, Music, Camera, Utensils, Check, Users } from 'lucide-react';
import tennisBallImg from '../assets/images/tennis_ball_3d_1782977413378.jpg';
import sportsImg from '../assets/images/sports_category_1782982626207.jpg';
import fitnessImg from '../assets/images/fitness_category_1782982641192.jpg';
import gamingImg from '../assets/images/gaming_category_1782982652533.jpg';
import activityImg from '../assets/images/activity_category_1782982665527.jpg';
import readingImg from '../assets/images/reading_category_1782982676089.jpg';
import musicImg from '../assets/images/music_category_1782982687539.jpg';
import photographyImg from '../assets/images/photography_category_1782982698123.jpg';
import cookingImg from '../assets/images/cooking_category_1782982714257.jpg';

const CATEGORIES = [
  { id: 'sports', name: 'Sports', image: sportsImg },
  { id: 'fitness', name: 'Fitness', image: fitnessImg },
  { id: 'gaming', name: 'Gaming', image: gamingImg },
  { id: 'activity', name: 'Activity', image: activityImg },
  { id: 'reading', name: 'Reading', image: readingImg },
  { id: 'music', name: 'Music', image: musicImg },
  { id: 'photography', name: 'Photography', image: photographyImg },
  { id: 'cooking', name: 'Cooking', image: cookingImg },
];

const SUB_INTERESTS: Record<string, string[]> = {
  sports: ['Tennis', 'Padel', 'Badminton', 'Squash', 'Pickleball', 'Basketball', 'Football'],
  fitness: ['Gym', 'Yoga', 'Pilates', 'CrossFit', 'Running', 'HIIT'],
  gaming: ['PC Gaming', 'Console', 'Mobile', 'Board Games', 'Tabletop', 'Esports'],
  activity: ['Hiking', 'Cycling', 'Swimming', 'Walking', 'Climbing'],
  reading: ['Fiction', 'Non-fiction', 'Sci-Fi', 'Fantasy', 'Business', 'Poetry'],
  music: ['Live Gigs', 'Producing', 'Jazz', 'Classical', 'Electronic', 'Indie'],
  photography: ['Portrait', 'Landscape', 'Street', 'Film', 'Digital'],
  cooking: ['Baking', 'Italian', 'Asian', 'Vegan', 'Meal Prep'],
};

export default function OnboardingBallScreen({ onNext }: { onNext: (interests: string[]) => void }) {
  const [phase, setPhase] = useState<'idle' | 'drag' | 'flight' | 'reveal' | 'select' | 'subselect' | 'communities'>('idle');
  const [selected, setSelected] = useState<string[]>([]);
  const [selectedSub, setSelectedSub] = useState<string[]>([]);
  const ballControls = useAnimation();
  const y = useMotionValue(0);
  const scale = useTransform(y, [0, 150], [1, 0.85]);

  const handleDragEnd = async (event: any, info: any) => {
    if (info.offset.y > 40) { // Pulled down far enough
      setPhase('flight');
      await ballControls.start({
        y: -500,
        scale: 0.5,
        rotate: 360 * 3, // Multiple spins
        transition: { duration: 0.6, ease: [0.25, 1, 0.5, 1] } // Decelerating arc
      });
      setPhase('reveal');
      setTimeout(() => setPhase('select'), 800);
    } else {
      // Snap back if not pulled enough
      ballControls.start({ y: 0, scale: 1, transition: { type: 'spring', stiffness: 400, damping: 25 } });
      setPhase('idle');
    }
  };

  const toggleCategory = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(c => c !== id) : [...prev, id]);
  };

  const toggleSub = (sub: string) => {
    setSelectedSub(prev => prev.includes(sub) ? prev.filter(s => s !== sub) : [...prev, sub]);
  };

  return (
    <div className="relative flex flex-col h-full bg-gray-50 overflow-hidden px-6 pt-16">
      {/* Header */}
      <div className="text-center z-10">
        <h2 className="text-3xl font-extrabold text-gray-900 mb-2 font-display tracking-tight">What moves you?</h2>
        <motion.p 
          key={phase}
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-gray-500 font-medium h-6"
        >
          {phase === 'idle' || phase === 'drag' 
            ? "Pull back & release the ball to discover" 
            : phase === 'flight' ? "Nice shot!" : "Select what you love to do"}
        </motion.p>
      </div>

      {/* Categories Cascade */}
      <div className="absolute inset-0 pt-36 px-4 pointer-events-none z-10 flex flex-wrap content-start gap-4 justify-center overflow-y-auto pb-32">
        {(phase === 'reveal' || phase === 'select') && CATEGORIES.map((cat, i) => {
          const isSelected = selected.includes(cat.id);
          return (
            <motion.div
              key={cat.id}
              initial={{ y: -600, opacity: 0, rotate: (i % 2 === 0 ? -8 : 8) }}
              animate={{ y: 0, opacity: 1, rotate: 0 }}
              transition={{ 
                type: 'spring', 
                stiffness: 110, 
                damping: 14, 
                delay: i * 0.08 
              }}
              className="pointer-events-auto"
            >
              <button
                onClick={() => toggleCategory(cat.id)}
                className={`flex flex-col items-start p-4 w-[42vw] sm:w-[150px] h-[130px] rounded-[24px] border-2 transition-all duration-200 relative overflow-hidden text-left shadow-sm
                  ${isSelected ? 'border-[#5B6B45] ring-2 ring-[#5B6B45] scale-[1.02]' : 'border-transparent hover:scale-[1.02]'}
                `}
              >
                <div className="absolute inset-0">
                  <img src={cat.image} alt={cat.name} className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-black/30" />
                </div>
                {isSelected && (
                  <motion.div 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-4 right-4 w-6 h-6 bg-[#5B6B45] rounded-full flex items-center justify-center shadow-sm z-10"
                  >
                    <Check size={14} className="text-white" strokeWidth={3} />
                  </motion.div>
                )}
                <div className="mt-auto relative z-10">
                  <span className="text-[17px] font-bold text-white leading-tight drop-shadow-md">{cat.name}</span>
                </div>
              </button>
            </motion.div>
          );
        })}
      </div>

      {/* The Ball Area */}
      <div className="absolute bottom-32 left-0 w-full flex justify-center z-20">
        {(phase === 'idle' || phase === 'drag' || phase === 'flight') && (
          <motion.div
            drag={phase !== 'flight' ? "y" : false}
            dragConstraints={{ top: 0, bottom: 150 }}
            dragElastic={0.4}
            onDragStart={() => setPhase('drag')}
            onDragEnd={handleDragEnd}
            animate={ballControls}
            style={{ y, scale }}
            className="relative cursor-grab active:cursor-grabbing"
          >
            {/* Trajectory Guide */}
            {phase === 'drag' && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute bottom-full left-1/2 -translate-x-1/2 mb-6 w-1 flex flex-col items-center gap-3"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-[#5B6B45] opacity-80" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#5B6B45] opacity-60" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#5B6B45] opacity-40" />
                <div className="w-1.5 h-1.5 rounded-full bg-[#5B6B45] opacity-20" />
              </motion.div>
            )}
            
            {/* Tennis Ball Visual */}
            <motion.div
              animate={phase === 'idle' ? { scale: [1, 1.05, 1] } : {}}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
              className="w-24 h-24 relative flex items-center justify-center"
            >
              <div className="absolute bottom-2 w-12 h-3 bg-black/15 blur-md rounded-full pointer-events-none" />
              <img src={tennisBallImg} alt="Tennis Ball" draggable={false} className="w-full h-full object-contain mix-blend-multiply relative z-10 pointer-events-none select-none" />
            </motion.div>
          </motion.div>
        )}
      </div>

      {/* Sub-select Phase (Bottom Sheet) */}
      <AnimatePresence>
        {phase === 'subselect' && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPhase('select')}
              className="absolute inset-0 bg-black/40 z-40"
            />
            
            {/* Bottom Sheet */}
            <motion.div 
              initial={{ y: '100%' }} 
              animate={{ y: 0 }} 
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="absolute bottom-0 left-0 right-0 h-[70vh] bg-white rounded-t-[2.5rem] z-50 flex flex-col shadow-2xl"
            >
              <div className="w-12 h-1.5 bg-gray-300 rounded-full mx-auto mt-4 mb-6" />
              
              <div className="px-6 mb-6">
                <h2 className="text-2xl font-extrabold text-gray-900 mb-2 font-display tracking-tight">Dive deeper</h2>
                <p className="text-gray-500 font-medium text-sm">Select a few specific topics you're into.</p>
              </div>
              
              <div className="flex-1 overflow-y-auto px-6 pb-32">
                <div className="flex flex-wrap gap-3 content-start">
                  {selected.flatMap(catId => SUB_INTERESTS[catId] || []).map(sub => {
                    const isSubSelected = selectedSub.includes(sub);
                    return (
                      <button
                        key={sub}
                        onClick={() => toggleSub(sub)}
                        className={`px-5 py-2.5 rounded-full border text-[14px] font-semibold transition-all shadow-sm ${isSubSelected ? 'bg-[#5B6B45] text-white border-[#5B6B45] shadow-[#5B6B45]/20' : 'bg-white text-gray-700 border-gray-200 hover:bg-gray-50'}`}
                      >
                        {sub}
                      </button>
                    );
                  })}
                </div>
              </div>
              
              <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-white via-white to-transparent">
                <button
                  onClick={() => setPhase('communities')}
                  disabled={selectedSub.length === 0}
                  className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[16px] tracking-wide shadow-[0_8px_16px_rgba(91,107,69,0.2)] disabled:opacity-50 disabled:shadow-none transition-all active:scale-[0.98]"
                >
                  Find Communities
                </button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Communities Phase */}
      <AnimatePresence>
        {phase === 'communities' && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }} 
            animate={{ opacity: 1, scale: 1 }} 
            className="absolute inset-0 pt-32 px-6 bg-gray-50 z-[60] flex flex-col"
          >
            <div className="mb-6 text-center flex flex-col items-center">
              <div className="w-16 h-16 bg-[#5B6B45]/10 rounded-full flex items-center justify-center mb-4">
                <Users size={32} className="text-[#5B6B45]" />
              </div>
              <h2 className="text-3xl font-extrabold text-gray-900 mb-2 font-display tracking-tight">You're in!</h2>
              <p className="text-gray-500 font-medium">We've auto-joined you to these local communities based on your interests.</p>
            </div>
            <div className="space-y-4 overflow-y-auto pb-32">
              {[
                { name: 'Koramangala Padel Club', members: '1.2k', type: 'Sports' },
                { name: 'Indiranagar Board Games', members: '450', type: 'Gaming' },
                { name: 'Cubbon Park Runners', members: '3.4k', type: 'Fitness' },
                { name: 'Bangalore Book Club', members: '2.1k', type: 'Reading' }
              ].slice(0, Math.max(2, selected.length + 1)).map((comm, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }} 
                  animate={{ opacity: 1, y: 0 }} 
                  transition={{ delay: i * 0.15 + 0.2 }}
                  key={comm.name} 
                  className="bg-white p-5 rounded-[24px] border border-gray-100 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <h4 className="font-bold text-gray-900 text-[16px]">{comm.name}</h4>
                    <p className="text-sm text-gray-500 font-medium mt-0.5">{comm.members} members • {comm.type}</p>
                  </div>
                  <div className="text-[#5B6B45] bg-[#5B6B45]/10 px-3 py-1.5 rounded-full text-xs font-bold flex items-center">
                    <Check size={14} className="mr-1" />
                    Joined
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="absolute bottom-8 left-6 right-6 z-50 bg-gray-50 pt-4">
              <button
                onClick={() => onNext(selectedSub)}
                className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[16px] tracking-wide shadow-[0_8px_16px_rgba(91,107,69,0.2)] transition-all active:scale-[0.98]"
              >
                Go to Home Feed
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Continue Button (Select Phase) */}
      {phase === 'select' && (
        <motion.div 
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="absolute bottom-8 left-6 right-6 z-30 pointer-events-auto"
        >
          <button
            onClick={() => setPhase('subselect')}
            disabled={selected.length === 0}
            className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[16px] tracking-wide shadow-[0_8px_16px_rgba(91,107,69,0.2)] disabled:opacity-50 disabled:shadow-none transition-all active:scale-[0.98]"
          >
            Continue {selected.length > 0 && `(${selected.length})`}
          </button>
        </motion.div>
      )}
    </div>
  );
}

