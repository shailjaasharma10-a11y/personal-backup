import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { Mail, Smartphone, ArrowLeft } from "lucide-react";

export function SplashScreen({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);
  const [showLoginForm, setShowLoginForm] = useState(false);

  const steps = [
    {
      bg: "https://images.unsplash.com/photo-1595435934249-5df7ed86e1c0?q=80&w=800&auto=format&fit=crop",
      tagline: "FIND YOUR SPORT MATES",
      title: "PLAY BEYOND\nTHE GAME",
      description:
        "Connect with athletes nearby, schedule sessions, and enjoy every match together.",
    },
    {
      bg: "https://images.unsplash.com/photo-1540317580384-e5d43616b9aa?q=80&w=800&auto=format&fit=crop",
      tagline: "YOUR EVENTS & ACTIVITIES",
      title: "DISCOVER.\nJOIN.\nENJOY.",
      description:
        "Explore community events, tournaments, and social gatherings happening around you.",
    },
    {
      bg: "https://images.unsplash.com/photo-1526628953301-3e589a6a8b74?q=80&w=800&auto=format&fit=crop",
      tagline: "JOIN THE COMMUNITY",
      title: "MEET.\nPLAY.\nREPEAT.",
      description:
        "Log in to connect with the community, schedule matches, and enjoy sports together anytime.",
    },
  ];

  const nextStep = () => {
    try {
      if (navigator.vibrate) navigator.vibrate(15);
    } catch (e) {
      // Ignore vibration errors in sandboxed iframes
    }
    if (step < steps.length - 1) {
      setStep((s) => s + 1);
    }
  };

  return (
    <div className="flex flex-col h-full w-full relative z-10 bg-brand-onyx overflow-hidden">
      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease: "easeInOut" }}
          className="absolute inset-0 z-0"
        >
          <img
            src={steps[step].bg}
            alt="Background"
            className="w-full h-full object-cover opacity-80"
          />
          <div
            className={`absolute inset-0 transition-colors duration-500 ${showLoginForm ? "bg-black/60" : "bg-gradient-to-b from-black/20 via-black/40 to-black/90"}`}
          ></div>
        </motion.div>
      </AnimatePresence>

      {!showLoginForm && (
        <div className="relative z-10 flex flex-col h-full justify-between pb-12 pt-16 px-8">
          <div className="flex justify-between items-center w-full">
            <div className="w-8"></div>
            {step < steps.length - 1 && (
              <button
                onClick={() => setStep(steps.length - 1)}
                className="text-white/80 font-medium text-sm tracking-wide hover:text-white transition-colors"
              >
                Skip
              </button>
            )}
          </div>

          <div className="flex flex-col items-center text-center mt-auto mb-12">
            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.4, ease: "easeOut" }}
                className="flex flex-col items-center gap-4 w-full"
              >
                {step < steps.length - 1 && (
                  <div className="bg-black/30 backdrop-blur-md border border-white/10 px-4 py-1.5 rounded-full flex items-center gap-2 mb-2">
                    <div className="flex -space-x-2">
                      <div className="w-5 h-5 rounded-full bg-brand-primary border border-white/20"></div>
                      <div className="w-5 h-5 rounded-full bg-brand-paper border border-white/20"></div>
                    </div>
                    <span className="text-[10px] font-bold tracking-widest text-white uppercase">
                      {steps[step].tagline}
                    </span>
                  </div>
                )}

                <h1 className="text-[44px] font-black tracking-tighter text-white leading-[1.05] whitespace-pre-line drop-shadow-lg">
                  {steps[step].title}
                </h1>

                <p className="text-[14px] font-medium text-white/80 max-w-[280px] mx-auto leading-relaxed mt-2 drop-shadow-md">
                  {steps[step].description}
                </p>
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="flex flex-col items-center gap-8 w-full">
            <div className="flex gap-2">
              {steps.map((_, i) => (
                <div
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${i === step ? "w-8 bg-brand-paper" : "w-2 bg-white/30"}`}
                />
              ))}
            </div>

            {step === steps.length - 1 ? (
              <div className="w-full space-y-3">
                <button
                  onClick={() => setShowLoginForm(true)}
                  className="w-full py-4 bg-brand-paper text-brand-ink font-bold text-[15px] rounded-full shadow-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                >
                  <Mail className="w-5 h-5" />
                  Login with Email Address
                </button>
                <button
                  onClick={() => setShowLoginForm(true)}
                  className="w-full py-4 bg-brand-paper text-brand-ink font-bold text-[15px] rounded-full shadow-xl hover:bg-gray-50 transition-all flex items-center justify-center gap-3"
                >
                  <Smartphone className="w-5 h-5" />
                  Login with Phone Number
                </button>
              </div>
            ) : (
              <button
                onClick={nextStep}
                className="w-full py-4 bg-brand-paper text-brand-ink font-bold text-[15px] rounded-full shadow-xl hover:bg-gray-50 transition-all flex items-center justify-center"
              >
                Continue
              </button>
            )}
          </div>
        </div>
      )}

      <AnimatePresence>
        {showLoginForm && (
          <motion.div
            initial={{ opacity: 0, y: "100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="absolute inset-x-0 bottom-0 bg-brand-paper rounded-t-[40px] z-20 px-8 pt-8 pb-12 flex flex-col h-[70%]"
          >
            <button
              onClick={() => setShowLoginForm(false)}
              className="absolute -top-16 left-6 text-white bg-black/20 p-2 rounded-full backdrop-blur-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-brand-paper px-6 py-2 rounded-[20px] shadow-sm font-display font-black text-3xl tracking-tighter text-brand-ink">
              Rally
            </div>

            <div className="text-center mt-6 mb-8">
              <h2 className="text-2xl font-bold text-brand-ink mb-2">
                Welcome Back!
              </h2>
              <p className="text-brand-muted text-[13px] font-medium leading-relaxed max-w-[280px] mx-auto">
                Log in to keep the rally going, find matches, book courts, and
                meet players near you.
              </p>
            </div>

            <div className="space-y-4 mb-4">
              <div>
                <label className="text-[13px] font-bold text-brand-ink mb-1.5 block">
                  Corporate Email
                </label>
                <input
                  type="text"
                  defaultValue="andhika@company.com"
                  className="w-full bg-brand-surface border border-transparent focus:border-brand-primary px-4 py-3.5 rounded-2xl text-[14px] font-medium text-brand-ink outline-none transition-colors"
                />
              </div>
              <div>
                <label className="text-[13px] font-bold text-brand-ink mb-1.5 block">
                  Password
                </label>
                <input
                  type="password"
                  defaultValue="••••••••••••••"
                  className="w-full bg-brand-surface border border-transparent focus:border-brand-primary px-4 py-3.5 rounded-2xl text-[14px] font-medium text-brand-ink outline-none transition-colors"
                />
              </div>
              <div className="flex justify-end">
                <button className="text-[12px] font-bold text-brand-muted">
                  Forgot Password?
                </button>
              </div>
            </div>

            <button
              onClick={onComplete}
              className="w-full py-4 bg-brand-primary text-white font-bold text-lg rounded-2xl shadow-lg shadow-brand-primary/30 hover:opacity-90 transition-opacity mb-8 mt-auto"
            >
              Login
            </button>

            <p className="text-center text-[12px] font-medium text-brand-muted mt-8 pb-4">
              Need access?{" "}
              <button className="font-bold text-brand-primary">
                Contact HR
              </button>
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
