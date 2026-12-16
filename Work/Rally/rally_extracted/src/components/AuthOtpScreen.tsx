import { useState } from 'react';
import { ArrowRight } from 'lucide-react';

export default function AuthOtpScreen({ email, onNext }: { email: string, onNext: () => void }) {
  const [otp, setOtp] = useState('');

  return (
    <div className="flex flex-col h-full bg-white px-6 pt-20 pb-8">
      <div className="flex-1">
        <h2 className="text-4xl font-display font-black text-gray-900 mb-2">Check your email</h2>
        <p className="text-gray-500 mb-10 text-lg font-medium">We sent a 4-digit code to <strong className="text-gray-800">{email}</strong></p>
        
        <div className="flex justify-between gap-4">
          {[1, 2, 3, 4].map((i) => (
            <input
              key={i}
              type="text"
              maxLength={1}
              className="w-[72px] h-[72px] text-center bg-[#F5F5F5] border-none rounded-[1.25rem] text-3xl font-display font-bold focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-green)] transition-all"
              onChange={(e) => {
                if (e.target.value && i < 4) {
                  const next = e.target.nextElementSibling as HTMLInputElement;
                  if (next) next.focus();
                }
                if (i === 4 && e.target.value) {
                    setOtp('1234'); // dummy behavior
                }
              }}
            />
          ))}
        </div>
      </div>
      
      <button
        onClick={onNext}
        className="w-full h-[56px] bg-[var(--color-brand-green)] text-white rounded-full font-bold text-[16px] tracking-wide flex items-center justify-center shadow-[0_8px_16px_rgba(91,107,69,0.2)] transition-transform active:scale-[0.98]"
      >
        Verify <ArrowRight size={20} className="ml-2" />
      </button>
    </div>
  );
}
