import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Heart,
  Cpu,
  Check,
  ArrowRight,
  Bluetooth,
  Activity,
  RotateCcw,
  Sparkles,
  Shield,
  Battery,
  Wifi,
  X,
  Smartphone,
  Info,
} from "lucide-react";

interface ConnectDeviceViewProps {
  onComplete: () => void;
}

type JourneyStepType = "selection" | "apple_health_perm" | "apple_health_sync" | "wearable_scan" | "wearable_pairing";

export function ConnectDeviceView({ onComplete }: ConnectDeviceViewProps) {
  // Main view state
  const [bottomSheetOpen, setBottomSheetOpen] = useState(false);
  const [journeyStep, setJourneyStep] = useState<JourneyStepType>("selection");
  const [success, setSuccess] = useState(false);
  
  // Settings / selections
  const [selectedSource, setSelectedSource] = useState<"apple" | "wearable" | null>(null);
  const [syncProgress, setSyncProgress] = useState(0);
  const [permissions, setPermissions] = useState({
    steps: true,
    heartRate: true,
    activeEnergy: true,
    sleep: true,
    workouts: true,
  });

  // Coordinates for 3D hover feedback on the watch card
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left - rect.width / 2) / (rect.width / 2);
    const y = (e.clientY - rect.top - rect.height / 2) / (rect.height / 2);
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  // Wearables with Rally's brand color tones
  const wearables = [
    { id: "rally_band", name: "Rally Band Active", type: "Rally BLE Sync", signal: 99, battery: 92 },
    { id: "whoop", name: "Whoop Strap 4.0", type: "Performance BLE", signal: 86, battery: 78 },
    { id: "garmin", name: "Garmin Fénix 7", type: "Multisport Sat", signal: 82, battery: 85 },
    { id: "fitbit", name: "Fitbit Charge 6", type: "Fitness Tracker", signal: 74, battery: 60 },
  ];

  // Syncing progress simulator
  useEffect(() => {
    if (journeyStep === "apple_health_sync" && bottomSheetOpen) {
      setSyncProgress(0);
      const timer = setInterval(() => {
        setSyncProgress((prev) => {
          if (prev >= 100) {
            clearInterval(timer);
            setTimeout(() => {
              setBottomSheetOpen(false);
              setSuccess(true);
            }, 800);
            return 100;
          }
          return prev + 4;
        });
      }, 70);
      return () => clearInterval(timer);
    }
  }, [journeyStep, bottomSheetOpen]);

  const triggerWearableScan = () => {
    setSelectedSource("wearable");
    setJourneyStep("wearable_scan");
    setBottomSheetOpen(true);
  };

  const triggerAppleHealth = () => {
    setSelectedSource("apple");
    setJourneyStep("apple_health_perm");
    setBottomSheetOpen(true);
  };

  const startPairing = (id: string) => {
    setJourneyStep("wearable_pairing");
    setTimeout(() => {
      setBottomSheetOpen(false);
      setSuccess(true);
    }, 4000);
  };

  return (
    <div className="flex flex-col h-full w-full bg-brand-surface text-brand-ink relative overflow-hidden select-none font-sans">
      
      {/* Decorative Brand Light Gradients */}
      <div className="absolute inset-0 pointer-events-none z-0 opacity-40">
        <div className="absolute top-0 right-0 w-80 h-80 rounded-full bg-brand-primary-light blur-[100px]" />
        <div className="absolute bottom-10 left-[-50px] w-72 h-72 rounded-full bg-emerald-500/5 blur-[80px]" />
      </div>

      <AnimatePresence mode="wait">
        
        {/* VIEW A: SUCCESS SCREEN (FULL SCREEN) */}
        {success ? (
          <motion.div
            key="success-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="flex-1 flex flex-col justify-between pt-16 pb-8 px-6 z-10 text-center"
          >
            {/* Celebration Icon Group */}
            <div className="flex-1 flex flex-col items-center justify-center">
              <div className="relative w-24 h-24 bg-brand-primary text-white rounded-full flex items-center justify-center shadow-xl shadow-brand-primary/20 mb-8">
                <motion.div
                  initial={{ scale: 0, rotate: -45 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
                >
                  <Check className="w-12 h-12 stroke-[3.5]" />
                </motion.div>

                {/* Floating active particles */}
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 15, ease: "linear" }}
                  className="absolute inset-[-12px] pointer-events-none"
                >
                  <Sparkles className="w-5 h-5 text-brand-primary absolute top-0 left-2" />
                  <Sparkles className="w-4 h-4 text-emerald-500 absolute bottom-3 right-1" />
                </motion.div>
              </div>

              {/* Success Info */}
              <h1 className="text-3xl font-black text-brand-ink tracking-tight font-display mb-3">
                All Systems Connected!
              </h1>
              <p className="text-brand-muted text-[15px] font-medium leading-relaxed max-w-[310px] mx-auto mb-8">
                Your health data is now synchronized. Rally will automatically fetch your active loops to count toward company milestones.
              </p>

              {/* Quick statistics preview card in Rally style */}
              <div className="w-full max-w-[320px] bg-white border border-brand-border rounded-[24px] p-5 shadow-sm text-left">
                <div className="flex items-center justify-between border-b border-brand-border pb-3 mb-3">
                  <span className="text-[11px] font-extrabold text-brand-muted tracking-wider uppercase font-mono">Synced Metrics</span>
                  <span className="text-[10px] font-bold text-brand-primary bg-brand-primary-light px-2.5 py-1 rounded-full uppercase">
                    Live Stream
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-brand-surface border border-brand-border/60 p-3 rounded-2xl">
                    <span className="text-[10px] font-bold text-brand-muted uppercase block leading-none">Steps Today</span>
                    <span className="text-lg font-black text-brand-ink mt-1.5 block tracking-tight font-mono">10,482</span>
                    <span className="text-[9px] text-brand-primary font-bold mt-1.5 block">✓ Verified</span>
                  </div>
                  <div className="bg-brand-surface border border-brand-border/60 p-3 rounded-2xl">
                    <span className="text-[10px] font-bold text-brand-muted uppercase block leading-none">Caloric Burn</span>
                    <span className="text-lg font-black text-brand-ink mt-1.5 block tracking-tight font-mono">412 kcal</span>
                    <span className="text-[9px] text-brand-primary font-bold mt-1.5 block">✓ Verified</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Action CTA */}
            <div className="pt-4">
              <button
                onClick={onComplete}
                className="w-full py-4 bg-brand-primary text-white font-extrabold text-base rounded-full shadow-lg shadow-brand-primary/20 hover:opacity-95 transition-opacity flex items-center justify-center gap-2 cursor-pointer"
              >
                Let&apos;s Enter Rally!
                <ArrowRight className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </motion.div>
        ) : (
          
          // VIEW B: MAIN BASE STATE (LANDING ON INTEGRATION STEP)
          <motion.div
            key="base-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex-1 flex flex-col justify-between pt-16 pb-8 px-6 z-10"
          >
            {/* Header badges */}
            <div className="text-center mt-2">
              <span className="text-[10px] font-bold uppercase tracking-widest text-brand-primary bg-brand-primary-light px-3.5 py-1.5 rounded-full inline-block mb-3 border border-brand-primary/10">
                Step 3 of 3 • Health Hub
              </span>
              <h1 className="text-3xl font-black text-brand-ink tracking-tight leading-tight font-display">
                Enable Live Tracking
              </h1>
              <p className="text-brand-muted text-[14px] font-medium leading-relaxed mt-2.5 max-w-[320px] mx-auto">
                Connect Rally to log your real-world activities, track metrics, and climb the leaderboards.
              </p>
            </div>

            {/* Premium central card with gyro parallax */}
            <div className="flex-1 flex flex-col items-center justify-center py-6">
              <div
                ref={cardRef}
                onMouseMove={handleMouseMove}
                onMouseLeave={handleMouseLeave}
                className="relative w-64 h-64 flex items-center justify-center cursor-pointer"
                style={{ perspective: "1000px" }}
              >
                {/* Brand-colored pulsating aura */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <motion.div
                    animate={{ scale: [1, 1.25, 1], opacity: [0.15, 0.3, 0.15] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="absolute w-48 h-48 rounded-full bg-brand-primary-light blur-xl"
                  />
                  <div className="absolute w-44 h-44 rounded-full border border-brand-primary/10 bg-brand-surface flex items-center justify-center">
                    <div className="w-32 h-32 rounded-full border border-brand-primary/20 border-dashed animate-spin-slow" />
                  </div>
                </div>

                {/* 3D Floating Smartwatch display */}
                <motion.div
                  animate={{
                    y: [0, -8, 0],
                    rotateY: mousePos.x * 20,
                    rotateX: -mousePos.y * 20,
                  }}
                  transition={{
                    y: { repeat: Infinity, duration: 3.5, ease: "easeInOut" },
                    rotateY: { type: "spring", stiffness: 100, damping: 15 },
                    rotateX: { type: "spring", stiffness: 100, damping: 15 },
                  }}
                  style={{ transformStyle: "preserve-3d" }}
                  className="relative w-28 h-40 drop-shadow-[0_15px_30px_rgba(90,114,71,0.15)]"
                >
                  {/* Frosted Strap (Top) */}
                  <div className="absolute top-0 left-1/2 -translate-x-1/2 w-12 h-14 bg-brand-primary/10 rounded-t-xl transform translate-z-[-10px] origin-bottom border-t border-x border-brand-border/40" 
                       style={{ transform: "rotateX(-10deg)" }} />

                  {/* Frosted Strap (Bottom) */}
                  <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-12 h-14 bg-brand-primary/10 rounded-b-xl transform translate-z-[-10px] origin-top border-b border-x border-brand-border/40"
                       style={{ transform: "rotateX(10deg)" }} />

                  {/* Watch body casing */}
                  <div className="absolute top-10 left-0 w-28 h-28 bg-white rounded-[28px] border border-brand-border p-1.5 shadow-md flex items-center justify-center"
                       style={{ transform: "translateZ(10px)" }}>
                    <div className="absolute inset-1 rounded-[22px] bg-brand-surface border border-brand-border/40 overflow-hidden flex flex-col items-center justify-between p-2">
                      <div className="text-[7px] text-brand-primary font-black uppercase tracking-wider">Rally Live</div>
                      <div className="relative w-10 h-10 flex items-center justify-center">
                        <svg className="absolute w-full h-full transform -rotate-90">
                          <circle cx="20" cy="20" r="17" fill="none" stroke="#F2F5EF" strokeWidth="2.5" />
                          <motion.circle 
                            cx="20" cy="20" r="17" fill="none" stroke="#5A7247" strokeWidth="3"
                            strokeDasharray={106}
                            animate={{ strokeDashoffset: [106, 35, 106] }}
                            transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                            strokeLinecap="round"
                          />
                        </svg>
                        <Activity className="w-3.5 h-3.5 text-brand-primary animate-pulse" />
                      </div>
                      <div className="flex flex-col items-center leading-none">
                        <span className="text-[9px] font-extrabold text-brand-ink font-mono">10,482</span>
                        <span className="text-[5px] text-brand-muted font-bold tracking-widest uppercase mt-0.5">STEPS</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </div>

              {/* Instructions badge */}
              <div className="text-center text-xs font-bold text-brand-primary flex items-center gap-1 bg-brand-primary-light border border-brand-primary/15 px-3 py-1 rounded-full">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Move mouse over watch to preview metrics</span>
              </div>
            </div>

            {/* Tactical Brand CTA buttons */}
            <div className="pt-4 space-y-3 relative z-10">
              <button
                onClick={triggerAppleHealth}
                className="w-full py-4 px-5 bg-brand-primary text-white font-extrabold text-base rounded-full shadow-lg shadow-brand-primary/25 hover:opacity-95 transition-opacity flex items-center justify-between group cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-white/10 rounded-full flex items-center justify-center">
                    <Heart className="w-4 h-4 text-white fill-current" />
                  </div>
                  <span>Sync Apple Health</span>
                </div>
                <ArrowRight className="w-5 h-5 text-white/80 group-hover:translate-x-1 transition-transform stroke-[2.5]" />
              </button>

              <button
                onClick={triggerWearableScan}
                className="w-full py-4 px-5 bg-white border border-brand-border hover:border-brand-primary/30 text-brand-ink font-extrabold text-base rounded-full shadow-sm flex items-center justify-between group transition-all cursor-pointer"
              >
                <div className="flex items-center gap-3">
                  <div className="w-7 h-7 bg-brand-primary-light rounded-full flex items-center justify-center">
                    <Cpu className="w-4 h-4 text-brand-primary" />
                  </div>
                  <span>Scan Bluetooth Devices</span>
                </div>
                <ArrowRight className="w-5 h-5 text-brand-muted group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onComplete}
                className="w-full text-center py-2 text-xs font-extrabold text-brand-muted hover:text-brand-ink uppercase tracking-wider transition-colors mt-1 font-mono"
              >
                Skip Connection &gt;
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* VIEW C: IOS-STYLE SLIDING BOTTOM SHEET */}
      <AnimatePresence>
        {bottomSheetOpen && (
          <>
            {/* Backdrop Dim overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.4 }}
              exit={{ opacity: 0 }}
              onClick={() => setBottomSheetOpen(false)}
              className="absolute inset-0 bg-brand-ink/40 z-40 cursor-pointer"
            />

            {/* Sliding Bottom Drawer */}
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 280, damping: 28 }}
              className="absolute bottom-0 inset-x-0 bg-white rounded-t-[32px] border-t border-brand-border shadow-[0_-8px_30px_rgba(26,29,26,0.12)] z-50 flex flex-col p-6 pb-8"
            >
              {/* Top Grabber Handle */}
              <div className="w-12 h-1.5 bg-brand-border rounded-full mx-auto mb-5" />

              {/* Close Button top-right */}
              <button
                onClick={() => setBottomSheetOpen(false)}
                className="absolute top-4 right-6 p-2 text-brand-muted hover:text-brand-ink hover:bg-brand-surface rounded-full transition-colors"
              >
                <X className="w-4 h-4 stroke-[2.5]" />
              </button>

              {/* Header inside Bottom Sheet */}
              <div className="mb-5">
                <h2 className="text-xl font-black text-brand-ink font-display">
                  {journeyStep === "apple_health_perm" && "Health Access Required"}
                  {journeyStep === "apple_health_sync" && "Calibrating Connection..."}
                  {journeyStep === "wearable_scan" && "Nearby Wearables"}
                  {journeyStep === "wearable_pairing" && "Confirm BLE Passcode"}
                </h2>
                <p className="text-brand-muted text-xs font-medium mt-1 leading-normal">
                  {journeyStep === "apple_health_perm" && "Select the metrics you'd like Rally to integrate from your iOS Health profile."}
                  {journeyStep === "apple_health_sync" && "Connecting the secure local database bridges and active counters."}
                  {journeyStep === "wearable_scan" && "Ensure your sports band, chest strap, or smartwatch has BLE active."}
                  {journeyStep === "wearable_pairing" && "Match the digital security key showing on your connected smart screen."}
                </p>
              </div>

              {/* Dynamic steps inside the Bottom Sheet */}
              <div className="min-h-[180px] max-h-[280px] overflow-y-auto no-scrollbar py-1 relative">
                
                {/* STAGE: Apple Health Permissions */}
                {journeyStep === "apple_health_perm" && (
                  <div className="space-y-2.5">
                    {(["steps", "heartRate", "activeEnergy", "sleep", "workouts"] as const).map((field) => {
                      const info = {
                        steps: { title: "Pedestrian Steps", desc: "Counts total steps walked" },
                        heartRate: { title: "Pulse Rate Stream", desc: "Monitors active heart cycles" },
                        activeEnergy: { title: "Metabolic Calories", desc: "Tracks activity kilocalories" },
                        sleep: { title: "Sleep Analysis", desc: "Calibrates recovery thresholds" },
                        workouts: { title: "Kinetic Workouts", desc: "Registers cardio sessions" },
                      }[field];

                      return (
                        <div
                          key={field}
                          className="flex items-center justify-between bg-brand-surface border border-brand-border/60 rounded-2xl px-4 py-2.5"
                        >
                          <div className="text-left">
                            <span className="text-xs font-bold text-brand-ink block">{info.title}</span>
                            <span className="text-[10px] text-brand-muted font-medium block mt-0.5">{info.desc}</span>
                          </div>
                          <button
                            onClick={() => setPermissions(prev => ({ ...prev, [field]: !prev[field] }))}
                            className={`w-11 h-6 rounded-full transition-colors relative flex items-center px-0.5 ${permissions[field] ? "bg-brand-primary" : "bg-brand-border"}`}
                          >
                            <motion.div
                              layout
                              className="w-5 h-5 bg-white rounded-full shadow-sm"
                              transition={{ type: "spring", stiffness: 500, damping: 30 }}
                              style={{ marginLeft: permissions[field] ? "auto" : "0px" }}
                            />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* STAGE: Apple Health Sync Progress */}
                {journeyStep === "apple_health_sync" && (
                  <div className="flex flex-col items-center justify-center pt-4">
                    {/* Ring loader */}
                    <div className="relative w-16 h-16 flex items-center justify-center bg-brand-primary-light rounded-full mb-4">
                      <motion.div
                        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
                        className="absolute inset-0 rounded-full border-2 border-brand-primary/20"
                      />
                      <Heart className="w-7 h-7 text-rose-500 fill-rose-500 animate-pulse" />
                    </div>

                    <div className="w-full space-y-2 px-4 max-w-[280px]">
                      <div className="flex justify-between text-xs font-bold text-brand-ink">
                        <span>Syncing dataset...</span>
                        <span>{syncProgress}%</span>
                      </div>
                      <div className="h-2 w-full bg-brand-surface border border-brand-border rounded-full overflow-hidden">
                        <motion.div
                          className="h-full bg-brand-primary rounded-full"
                          style={{ width: `${syncProgress}%` }}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* STAGE: Bluetooth Scan list */}
                {journeyStep === "wearable_scan" && (
                  <div className="space-y-2 pr-0.5">
                    <div className="flex items-center justify-between text-[10px] text-brand-muted font-mono font-black mb-2 uppercase">
                      <span>Proximity List</span>
                      <span className="text-brand-primary flex items-center gap-1 animate-pulse">
                        <span className="w-1.5 h-1.5 rounded-full bg-brand-primary" />
                        Scanning...
                      </span>
                    </div>

                    {wearables.map((device) => (
                      <button
                        key={device.id}
                        onClick={() => startPairing(device.id)}
                        className="w-full bg-brand-surface border border-brand-border hover:border-brand-primary/40 rounded-2xl p-3 flex items-center justify-between transition-all group cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 bg-brand-primary-light text-brand-primary rounded-xl flex items-center justify-center">
                            <Cpu className="w-4.5 h-4.5" />
                          </div>
                          <div className="text-left">
                            <h4 className="text-xs font-bold text-brand-ink">{device.name}</h4>
                            <p className="text-[10px] text-brand-muted font-medium">{device.type}</p>
                          </div>
                        </div>

                        <div className="text-right font-mono text-[10px] flex flex-col items-end">
                          <span className="text-brand-primary font-bold">{device.signal}% Signal</span>
                          <span className="text-brand-muted text-[8px] mt-0.5">Batt: {device.battery}%</span>
                        </div>
                      </button>
                    ))}
                  </div>
                )}

                {/* STAGE: Bluetooth Pairing Handshake */}
                {journeyStep === "wearable_pairing" && (
                  <div className="flex flex-col items-center justify-center pt-2">
                    {/* Security Passcode Container */}
                    <div className="bg-brand-surface border border-brand-border rounded-2xl p-4 flex flex-col items-center max-w-[200px] mb-4 text-center">
                      <span className="text-[8px] text-brand-muted font-black tracking-widest uppercase font-mono mb-2">
                        Pairing Handshake
                      </span>
                      <span className="text-2xl font-black text-brand-primary tracking-widest font-mono">
                        8 4 1 9
                      </span>
                      <span className="text-[8px] text-brand-muted font-bold mt-2">
                        Confirm connection code on your watch screen.
                      </span>
                    </div>

                    <div className="flex items-center gap-2 text-xs font-bold text-brand-ink">
                      <motion.div 
                        animate={{ rotate: 360 }}
                        transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                        className="w-4 h-4 border-2 border-brand-primary border-t-transparent rounded-full"
                      />
                      <span className="text-brand-primary">Securing sync channel...</span>
                    </div>
                  </div>
                )}

              </div>

              {/* Bottom Sheet Actions */}
              <div className="border-t border-brand-border pt-4 mt-4 flex gap-3">
                {journeyStep === "apple_health_perm" && (
                  <>
                    <button
                      onClick={() => setBottomSheetOpen(false)}
                      className="flex-1 py-3.5 bg-brand-surface text-brand-ink font-bold text-sm rounded-full border border-brand-border cursor-pointer hover:bg-slate-50 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => setJourneyStep("apple_health_sync")}
                      className="flex-1 py-3.5 bg-brand-primary text-white font-extrabold text-sm rounded-full shadow-md shadow-brand-primary/20 hover:opacity-95 transition-opacity cursor-pointer"
                    >
                      Grant &amp; Sync
                    </button>
                  </>
                )}

                {journeyStep === "apple_health_sync" && (
                  <button
                    disabled
                    className="w-full py-3.5 bg-brand-surface text-brand-muted font-bold text-sm rounded-full border border-brand-border cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
                    Bridging secure local database...
                  </button>
                )}

                {journeyStep === "wearable_scan" && (
                  <button
                    onClick={() => setBottomSheetOpen(false)}
                    className="w-full py-3.5 bg-brand-surface text-brand-ink font-extrabold text-sm rounded-full border border-brand-border cursor-pointer hover:bg-slate-50 transition-colors"
                  >
                    Cancel Scan
                  </button>
                )}

                {journeyStep === "wearable_pairing" && (
                  <div className="w-full bg-brand-primary-light text-brand-primary rounded-xl p-3 text-center text-xs font-bold flex items-center justify-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-ping" />
                    Establishing handshake... Do not close.
                  </div>
                )}
              </div>

            </motion.div>
          </>
        )}
      </AnimatePresence>

    </div>
  );
}
