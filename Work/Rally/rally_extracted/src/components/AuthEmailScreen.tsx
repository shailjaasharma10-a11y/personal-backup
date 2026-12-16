import React, { useState, useRef } from 'react';
import { Mail, Smartphone } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import avatar1 from '../assets/images/indian_woman_avatar_1782984893713.jpg';
import avatar2 from '../assets/images/indian_man_avatar_1782984912882.jpg';

export default function AuthEmailScreen({ onNext }: { onNext: (email: string) => void }) {
  const [email, setEmail] = useState('rahul.sharma@tcs.com');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [otpSent, setOtpSent] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^[0-9]*$/.test(value)) return;
    
    const newOtp = [...otp];
    // Take only the last character in case they paste or type fast
    newOtp[index] = value.slice(-1);
    setOtp(newOtp);

    // Move to next input
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  return (
    <div className="relative flex flex-col h-full bg-gray-100 overflow-hidden">
      {/* Background Video Header */}
      <div className="absolute top-0 left-0 right-0 h-[45%] overflow-hidden">
        <video 
          autoPlay 
          loop 
          muted 
          playsInline 
          className="w-full h-full object-cover"
          src="https://cdn.pixabay.com/video/2023/10/22/186001-876938920_large.mp4"
        />
        <div className="absolute inset-0 bg-black/30" />
      </div>
      
      {/* Top Nav */}
      <div className="absolute top-12 left-6 z-10 text-white cursor-pointer" onClick={() => window.history.back()}>
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5M12 19l-7-7 7-7"/></svg>
      </div>

      {/* Main Content Card Wrapper */}
      <motion.div 
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', damping: 25, stiffness: 200 }}
        className="absolute top-[35%] bottom-0 left-0 right-0 flex flex-col"
      >
        {/* Logo Text overlaying the card edge */}
        <div className="absolute -top-8 left-1/2 -translate-x-1/2 flex items-center justify-center z-20 pointer-events-none">
           <svg width="200" height="80" viewBox="0 0 200 80" className="overflow-visible">
             <text x="50%" y="50%" dominantBaseline="middle" textAnchor="middle" 
                   className="font-display font-black text-5xl tracking-tight" 
                   fill="var(--color-brand-green-dark)" 
                   stroke="white" 
                   strokeWidth="12" 
                   strokeLinejoin="round"
                   paintOrder="stroke fill">
               Rally
             </text>
           </svg>
        </div>

        {/* Scrollable Card Content */}
        <div className="flex-1 bg-white rounded-t-[2.5rem] px-6 pt-12 pb-8 flex flex-col shadow-2xl overflow-y-auto scrollbar-hide relative z-10">
          <div className="text-center mb-8 mt-2">
            <h2 className="text-2xl font-bold text-gray-900 mb-2 font-display">Welcome Back!</h2>
            <p className="text-gray-500 text-sm">
              Log in to keep the rally going, find matches, book courts, and meet players near you.
            </p>
          </div>
        
          <div className="space-y-4 mb-8">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2 ml-1">Work Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={otpSent}
                className="w-full h-[52px] px-4 bg-[#F5F5F5] border-none rounded-[1.25rem] text-[15px] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-green)] transition-all font-medium disabled:opacity-60"
              />
            </div>
            
            <AnimatePresence>
              {otpSent && (
                <motion.div
                  initial={{ opacity: 0, height: 0, marginTop: 0 }}
                  animate={{ opacity: 1, height: 'auto', marginTop: 24 }}
                  exit={{ opacity: 0, height: 0, marginTop: 0 }}
                  className="overflow-hidden"
                >
                  <label className="block text-sm font-semibold text-gray-900 mb-3 ml-1 text-center">Enter 6-digit OTP</label>
                  <div className="flex justify-between gap-2 px-1">
                    {otp.map((digit, index) => (
                      <input
                        key={index}
                        ref={el => inputRefs.current[index] = el}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        className="w-[45px] h-[52px] bg-[#F5F5F5] border-none rounded-xl text-[20px] font-bold text-center text-gray-900 focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-green)] transition-all"
                      />
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          
          <button
            onClick={() => {
              if (!otpSent) {
                setOtpSent(true);
              } else if (otp.join('').length === 6) {
                onNext(email);
              }
            }}
            className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[17px] flex items-center justify-center shadow-[0_8px_16px_rgba(91,107,69,0.2)] hover:shadow-[0_12px_24px_rgba(91,107,69,0.3)] transition-transform active:scale-[0.98] mb-8 tracking-wide"
          >
            {otpSent ? 'Verify & Login' : 'Send OTP'}
          </button>

          <div className="mt-auto space-y-3 pb-4 pt-4 text-center">
            <p className="text-sm font-medium text-gray-500">
              Having trouble logging in? <br />
              <span className="text-[var(--color-brand-green)] font-bold cursor-pointer hover:underline mt-1 inline-block">Contact HR</span>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
