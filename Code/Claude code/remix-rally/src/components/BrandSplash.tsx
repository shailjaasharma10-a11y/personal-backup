import { motion } from "motion/react";
import { useEffect } from "react";

export function BrandSplash({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    // Extended the timer a bit for a video splash
    const timer = setTimeout(onComplete, 4000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className="flex flex-col h-full w-full relative z-10 bg-brand-onyx overflow-hidden items-center justify-center">
      {/* Background Video (Placeholder used since the uploaded video was not passed to the workspace) */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute min-w-full min-h-full object-cover opacity-50"
          src="https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4"
        />
        <div className="absolute inset-0 bg-brand-onyx/40 mix-blend-multiply"></div>
      </div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        className="flex flex-col items-center relative z-10"
      >
        <motion.div
          initial={{ rotate: -90, opacity: 0 }}
          animate={{ rotate: 0, opacity: 1 }}
          transition={{
            duration: 0.8,
            delay: 0.6,
            type: "spring",
            bounce: 0.4,
          }}
          className="w-28 h-28 bg-white/10 backdrop-blur-md rounded-[32px] border border-white/20 flex items-center justify-center shadow-2xl mb-8 relative overflow-hidden"
        >
          <span className="text-6xl drop-shadow-md relative z-10">🎾</span>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.8 }}
          className="font-display font-black text-[64px] tracking-tighter text-white drop-shadow-2xl leading-none mb-4"
        >
          Rally
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 1 }}
          className="text-white/80 font-bold tracking-[0.25em] uppercase text-[12px] opacity-90"
        >
          Corporate Engagement
        </motion.p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 1.5 }}
        className="absolute bottom-16 flex flex-col items-center relative z-10"
      >
        <div className="flex gap-2 mb-2">
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4 }}
            className="w-2 h-2 rounded-full bg-brand-paper"
          ></motion.div>
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4, delay: 0.2 }}
            className="w-2 h-2 rounded-full bg-brand-paper"
          ></motion.div>
          <motion.div
            animate={{ scale: [1, 1.3, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 1.4, delay: 0.4 }}
            className="w-2 h-2 rounded-full bg-brand-paper"
          ></motion.div>
        </div>
      </motion.div>
    </div>
  );
}
