import { Home, Compass, MessageSquare, User } from 'lucide-react';

export default function BottomNav({ active, onNavigate }: { active: string, onNavigate: (screen: string) => void }) {
  const navItems = [
    { id: 'home', icon: Home, label: 'Home' },
    { id: 'discover', icon: Compass, label: 'Explore' },
    { id: 'messages', icon: MessageSquare, label: 'Messages' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-3 z-50 rounded-b-[2.5rem]">
      <div className="flex justify-between items-center pb-2">
        {navItems.map((item) => {
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={`flex flex-col items-center p-2 transition-colors ${
                isActive ? 'text-orange-500' : 'text-gray-400 hover:text-gray-800'
              }`}
            >
              <item.icon size={24} className="mb-1" strokeWidth={isActive ? 2.5 : 2} />
              <span className="text-[10px] font-bold">{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
