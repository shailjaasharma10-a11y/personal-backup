import { Mail, Smartphone } from 'lucide-react';
import avatar1 from '../assets/images/indian_woman_avatar_1782984893713.jpg';
import avatar2 from '../assets/images/indian_man_avatar_1782984912882.jpg';

export default function AuthLandingScreen({ onNext }: { onNext: () => void }) {
  return (
    <div className="relative flex flex-col justify-end h-full w-full p-6 overflow-hidden">
      <video 
        autoPlay 
        loop 
        muted 
        playsInline 
        className="absolute inset-0 w-full h-full object-cover"
        src="https://cdn.pixabay.com/video/2023/10/22/186001-876938920_large.mp4"
      />
      <div className="absolute inset-0 bg-black/40 bg-gradient-to-t from-black/90 via-black/40 to-transparent"></div>
      
      <div className="relative z-10 flex flex-col pb-6">
        <h1 className="text-[4rem] leading-[1] font-black text-white font-display tracking-tight drop-shadow-xl mb-4">
          MEET.<br/>PLAY.<br/>REPEAT.
        </h1>
        
        <p className="text-white/90 font-medium text-[15px] leading-relaxed mb-10 max-w-[90%]">
          Login to connect with the community, schedule matches, and enjoy sports together anytime.
        </p>

        <div className="space-y-4">
          <button
            onClick={onNext}
            className="w-full h-[56px] bg-white text-gray-900 rounded-full font-bold text-[16px] tracking-wide flex items-center justify-center transition-transform active:scale-[0.98]"
          >
            <Mail size={20} className="mr-3" />
            Login with Email Address
          </button>
        </div>
      </div>
    </div>
  );
}
