import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { Check, ArrowLeft } from "lucide-react";

export function InterestSelection({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(1);
  const [selectedSports, setSelectedSports] = useState<string[]>([]);
  const [selectedHobbies, setSelectedHobbies] = useState<string[]>([]);

  const sports = [
    {
      id: "tennis",
      label: "Tennis",
      img: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "basketball",
      label: "Basketball",
      img: "https://images.unsplash.com/photo-1546519638-68e109498ffc?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "running",
      label: "Running",
      img: "https://images.unsplash.com/photo-1552674605-15c37112ee5d?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "football",
      label: "Football",
      img: "https://images.unsplash.com/photo-1579952363873-27f3bade9f55?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "gym",
      label: "Gym",
      img: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "badminton",
      label: "Badminton",
      img: "https://images.unsplash.com/photo-1622279457486-62dcc4a631d6?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "cycling",
      label: "Cycling",
      img: "https://images.unsplash.com/photo-1517649763962-0c623066013b?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "yoga",
      label: "Yoga",
      img: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=400&auto=format&fit=crop",
    },
  ];

  const hobbies = [
    {
      id: "photography",
      label: "Photography",
      img: "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "painting",
      label: "Painting",
      img: "https://images.unsplash.com/photo-1513364776144-60967b0f800f?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "music",
      label: "Music",
      img: "https://images.unsplash.com/photo-1511379938547-c1f69419868d?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "reading",
      label: "Reading",
      img: "https://images.unsplash.com/photo-1512820790803-83ca734da794?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "cooking",
      label: "Cooking",
      img: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "gaming",
      label: "Gaming",
      img: "https://images.unsplash.com/photo-1542751371-adc38448a05e?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "traveling",
      label: "Traveling",
      img: "https://images.unsplash.com/photo-1436491865332-7a61a109cc05?q=80&w=400&auto=format&fit=crop",
    },
    {
      id: "coding",
      label: "Coding",
      img: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=80&w=400&auto=format&fit=crop",
    },
  ];

  const toggleInterest = (id: string, type: "sports" | "hobbies") => {
    try {
      if (navigator.vibrate) navigator.vibrate(10);
    } catch (e) {
      // Ignore vibration errors in sandboxed iframes
    }
    if (type === "sports") {
      setSelectedSports((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
      );
    } else {
      setSelectedHobbies((prev) =>
        prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id],
      );
    }
  };

  const handleNext = () => {
    if (step === 1) setStep(2);
    else onComplete();
  };

  const currentList = step === 1 ? sports : hobbies;
  const currentSelected = step === 1 ? selectedSports : selectedHobbies;

  return (
    <div className="flex flex-col h-full w-full bg-white pt-16 pb-8 px-6">
      {step === 2 && (
        <button
          onClick={() => setStep(1)}
          className="absolute top-6 left-6 p-2 bg-brand-surface rounded-full text-brand-ink"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
      )}

      <motion.div
        key={`header-${step}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 mt-6"
      >
        <h1 className="text-[32px] font-black text-brand-ink mb-2 tracking-tight leading-tight">
          {step === 1
            ? "What sports do you play?"
            : "What are your other interests?"}
        </h1>
        <p className="text-brand-muted text-[15px] font-medium leading-relaxed">
          {step === 1
            ? "Select your favorites to personalize your feed and discover nearby matches."
            : "We'll use this to curate your social feed and find like-minded people."}
        </p>
      </motion.div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-8 -mx-2 px-2 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={`grid-${step}`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-2 gap-3 absolute w-[calc(100%-1rem)]"
          >
            {currentList.map((interest, idx) => {
              const isSelected = currentSelected.includes(interest.id);
              return (
                <motion.button
                  key={interest.id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: idx * 0.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() =>
                    toggleInterest(
                      interest.id,
                      step === 1 ? "sports" : "hobbies",
                    )
                  }
                  className={`relative rounded-3xl overflow-hidden transition-all duration-200 h-32 flex flex-col justify-end p-4 shadow-sm ${
                    isSelected
                      ? "ring-4 ring-brand-primary ring-offset-2 ring-offset-white"
                      : "hover:shadow-md"
                  }`}
                >
                  <img
                    src={interest.img}
                    alt={interest.label}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                  <div
                    className={`absolute inset-0 transition-colors duration-200 ${isSelected ? "bg-brand-primary/40" : "bg-gradient-to-t from-black/80 via-black/20 to-transparent"}`}
                  ></div>

                  <span className="relative z-10 font-bold text-white text-lg drop-shadow-md text-left leading-tight">
                    {interest.label}
                  </span>

                  {isSelected && (
                    <div className="absolute top-3 right-3 bg-white text-brand-primary rounded-full p-1 shadow-sm">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="pt-4 bg-white relative z-10 mt-auto">
        <button
          onClick={handleNext}
          disabled={currentSelected.length === 0 && step === 1}
          className={`w-full py-4 font-bold text-lg rounded-full transition-all duration-200 flex items-center justify-center ${
            currentSelected.length > 0 || step === 2
              ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/30 hover:opacity-90"
              : "bg-brand-surface text-brand-muted cursor-not-allowed border border-brand-border"
          }`}
        >
          {step === 2 && currentSelected.length === 0
            ? "Skip for now"
            : step === 1
              ? currentSelected.length > 0
                ? `Continue (${currentSelected.length})`
                : "Select at least one"
              : `Finish (${currentSelected.length})`}
        </button>
      </div>
    </div>
  );
}
