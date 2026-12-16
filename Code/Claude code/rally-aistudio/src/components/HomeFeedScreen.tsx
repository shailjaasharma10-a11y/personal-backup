import { useState, useEffect } from 'react';
import { Bell, MapPin, ChevronRight, User, Home, Search, MessageSquare, SlidersHorizontal, Heart, MessageCircle, Share2, MoreHorizontal, Sun, Moon } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// --- MOCK DATA ---
import tennisPostImg from '../assets/images/tennis_match_post_1782986254837.jpg';
import fitnessSprintImg from '../assets/images/fitness_sprint_post_1782986287229.jpg';
import fitnessCategoryImg from '../assets/images/fitness_category_1782982641192.jpg';
import activityCategoryImg from '../assets/images/activity_category_1782982665527.jpg';
import sportsCategoryImg from '../assets/images/sports_category_1782982626207.jpg';
import padelArenaCard from '../assets/images/padel_arena_card_1782975512687.jpg';

import tennisCourtBg from '../assets/images/tennis_court_bg_1782975472536.jpg';

const currentUser = {
  name: "Sarah",
  notificationCount: 3,
  upcomingEventCount: 2,
  newMembersCount: 15,
  avatar: "https://i.pravatar.cc/150?img=5"
};

const CHALLENGES = [
  { id: "c1", name: "Fitness Sprint 30", sport: "Fitness", daysRemaining: 15, totalDays: 30, participantCount: 234, userRank: 12, progress: 50, image: fitnessCategoryImg },
  { id: "c2", name: "Weekly Step Count", sport: "Activity", daysRemaining: 2, totalDays: 7, participantCount: 89, userRank: 5, progress: 85, image: activityCategoryImg },
  { id: "c3", name: "Yoga Master", sport: "Fitness", daysRemaining: 10, totalDays: 30, participantCount: 150, userRank: 42, progress: 33, image: sportsCategoryImg },
];

const EVENTS = [
  { id: "e1", title: "Tennis @ Pune Courts", date: "Jul 10", time: "18:30", location: "Pune Courts", spotsTotal: 10, spotsFilled: 8, organizer: "Rahul Sharma", sport: "Tennis", difficulty: "Intermediate", image: tennisCourtBg },
  { id: "e2", title: "Corporate Badminton", date: "Jul 12", time: "19:00", location: "Kanteerava", spotsTotal: 16, spotsFilled: 16, organizer: "Karan M.", sport: "Badminton", difficulty: "All Levels", image: activityCategoryImg },
  { id: "e3", title: "Morning Run Club", date: "Jul 15", time: "06:00", location: "Cubbon Park", spotsTotal: 50, spotsFilled: 22, organizer: "Anjali T.", sport: "Running", difficulty: "Beginner", image: fitnessSprintImg },
];

const COMMUNITIES = [
  { id: "com1", name: "Tennis", memberCount: 342, eventsPerMonth: 12, image: padelArenaCard, emoji: '🎾' },
  { id: "com2", name: "Tech Runners", memberCount: 890, eventsPerMonth: 8, image: activityCategoryImg, emoji: '🏃' },
  { id: "com3", name: "Board Gamers", memberCount: 156, eventsPerMonth: 4, image: sportsCategoryImg, emoji: '🎲' },
  { id: "com4", name: "Weekend Football", memberCount: 520, eventsPerMonth: 16, image: fitnessCategoryImg, emoji: '⚽' },
];

const CHAMPIONS = [
  { id: "ch1", name: "Rahul Sharma", sport: "Tennis", rank: 1, wins: 24, tournaments: 2, avatar: "https://i.pravatar.cc/150?img=11" },
  { id: "ch2", name: "Vikram R.", sport: "Badminton", rank: 2, wins: 18, tournaments: 1, avatar: "https://i.pravatar.cc/150?img=12" },
  { id: "ch3", name: "Anita K.", sport: "Squash", rank: 3, wins: 15, tournaments: 1, avatar: "https://i.pravatar.cc/150?img=9" },
  { id: "ch4", name: "Suresh", sport: "Table Tennis", rank: 1, wins: 30, tournaments: 3, avatar: "https://i.pravatar.cc/150?img=15" },
];

const SUGGESTED_COMMUNITIES = [
  { id: "sc1", name: "Yoga @ Pune", memberCount: 156, reason: "Based on your interests", image: sportsCategoryImg },
  { id: "sc2", name: "Chess Masters", memberCount: 89, reason: "Based on Gaming interest", image: activityCategoryImg },
  { id: "sc3", name: "Photography Walks", memberCount: 230, reason: "Based on Photography interest", image: fitnessCategoryImg },
];

const FEED_POSTS_ORG = [
  { id: "p1", author: { name: "Priya Singh", company: "Engineering" }, timestamp: "2h ago", content: "Just won a thrilling match at MG Courts! 🎾🔥", likes: 34, comments: 8, shares: 3, avatar: "https://i.pravatar.cc/150?img=9", image: tennisPostImg },
  { id: "p2", author: { name: "Karan M.", company: "Design" }, timestamp: "5h ago", content: "Anyone up for a quick 5k run tomorrow morning before standup?", likes: 12, comments: 4, shares: 0, avatar: "https://i.pravatar.cc/150?img=11" },
];

const FEED_POSTS_GLOBAL = [
  { id: "p3", author: { name: "Sneha", company: "Infosys" }, timestamp: "1h ago", content: "Our team just finished the 30-day fitness sprint! Feeling stronger. 💪", likes: 156, comments: 23, shares: 12, avatar: "https://i.pravatar.cc/150?img=20", image: fitnessSprintImg },
  { id: "p1_g", author: { name: "Priya Singh", company: "Acme Corp" }, timestamp: "2h ago", content: "Just won a thrilling match at MG Courts! 🎾🔥", likes: 34, comments: 8, shares: 3, avatar: "https://i.pravatar.cc/150?img=9", image: tennisPostImg },
  { id: "p4", author: { name: "Rahul", company: "Wipro" }, timestamp: "1d ago", content: "Organizing a massive corporate football tournament next month. DM for details!", likes: 89, comments: 45, shares: 10, avatar: "https://i.pravatar.cc/150?img=33" },
];

// --- REUSABLE COMPONENTS ---

const Carousel = ({ title, items, renderItem, onViewAll, emptyMessage, badge, hideHeader = false }: any) => {
  return (
    <div className="mb-8">
      {!hideHeader && (
        <div className="flex justify-between items-center px-6 mb-4">
          <div className="flex items-center gap-2">
            <h2 className="text-[18px] font-bold font-display text-gray-900 tracking-tight">{title}</h2>
            {badge && <span className="bg-slate-100 text-slate-700 text-[10px] font-black px-2 py-0.5 rounded-full">{badge}</span>}
          </div>
          {onViewAll && (
             <button onClick={onViewAll} className="text-[12px] font-bold text-slate-600 hover:text-slate-900 transition-colors">View All</button>
          )}
        </div>
      )}
      {items.length === 0 ? (
        <div className="px-6 text-gray-500 text-sm font-medium">{emptyMessage}</div>
      ) : (
        <div className="flex gap-3 overflow-x-auto pb-3 scrollbar-hide snap-x snap-mandatory px-6">
          {items.map((item: any) => (
             <div key={item.id} className="snap-start shrink-0">
               {renderItem(item)}
             </div>
          ))}
          {onViewAll && items.length > 2 && (
             <div className="snap-start shrink-0 flex items-center justify-center w-[80px] h-auto">
               <button onClick={onViewAll} className="flex flex-col items-center justify-center gap-1.5 text-gray-400 hover:text-slate-700 transition-colors">
                  <div className="w-10 h-10 rounded-full border border-dashed border-gray-300 flex items-center justify-center">
                    <ChevronRight size={20} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">More</span>
               </button>
             </div>
          )}
        </div>
      )}
    </div>
  );
};

const ChallengeCard = ({ challenge }: any) => (
  <div className="w-[180px] h-[120px] relative rounded-[16px] overflow-hidden shadow-sm group cursor-pointer border border-black/5 active:scale-[0.98] transition-all">
     <div className="absolute inset-0">
       <img src={challenge.image} alt={challenge.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
       <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
     </div>
     
     <div className="absolute inset-0 p-3 flex flex-col justify-end">
       <div className="absolute top-2 left-2">
          <span className="text-[9px] font-black text-white bg-slate-800/90 backdrop-blur-sm px-2 py-0.5 rounded-full uppercase tracking-widest">{challenge.sport}</span>
       </div>
       <h3 className="font-bold text-white text-[13px] leading-tight mb-2 truncate drop-shadow-md">{challenge.name}</h3>
       
       <div>
         <div className="flex justify-between text-[9px] font-bold text-white/80 mb-1 uppercase tracking-wide">
           <span>{challenge.daysRemaining}d left</span>
           <span>{challenge.progress}%</span>
         </div>
         <div className="w-full bg-white/20 backdrop-blur-sm rounded-full h-1">
           <div className="bg-slate-300 h-1 rounded-full shadow-[0_0_8px_rgba(255,255,255,0.4)]" style={{ width: `${challenge.progress}%` }} />
         </div>
       </div>
     </div>
  </div>
);

const EventCard = ({ event }: any) => (
  <div className="w-[280px] h-[100px] bg-white rounded-[16px] p-2 flex gap-3 border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)] relative overflow-hidden group cursor-pointer active:scale-[0.98] transition-transform">
    <div className="w-[70px] h-full rounded-[12px] overflow-hidden relative shrink-0">
       <img src={event.image || padelArenaCard} className="w-full h-full object-cover" />
       <div className="absolute inset-0 bg-black/30" />
       <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
         <span className="text-[9px] font-black uppercase tracking-widest">{event.date.split(' ')[0]}</span>
         <span className="text-[18px] font-display font-black leading-none">{event.date.split(' ')[1] || event.date.split(' ')[0].replace(/\D/g, '') || '10'}</span>
       </div>
    </div>
    <div className="flex-1 min-w-0 flex flex-col justify-center py-1 pr-2">
      <h4 className="font-bold text-gray-900 text-[14px] truncate mb-0.5">{event.title}</h4>
      <p className="text-[11px] font-medium text-gray-500 flex items-center truncate">
        <MapPin size={11} className="mr-1 shrink-0 text-gray-400" /> {event.location} • {event.time}
      </p>
      <div className="flex items-center justify-between mt-3">
        <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
           <span className="text-gray-800">{event.spotsFilled}</span>/{event.spotsTotal} spots
        </div>
        <button className="text-[10px] font-bold text-white bg-slate-800 px-3 py-1 rounded-md active:scale-95 transition-transform">Join</button>
      </div>
    </div>
  </div>
);

const CommunityCard = ({ community, onClick }: any) => (
  <div onClick={onClick} className="w-[68px] flex flex-col items-center gap-1.5 cursor-pointer active:scale-95 transition-transform group">
    <div className="w-[60px] h-[60px] rounded-full p-[2.5px] bg-gradient-to-tr from-blue-500 to-cyan-400 shrink-0 shadow-sm">
      <div className="w-full h-full rounded-full border-2 border-white overflow-hidden relative bg-gray-50">
        <img src={community.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 bg-black/10 flex items-center justify-center text-xl shadow-inner">
          {community.emoji || '🎾'}
        </div>
      </div>
    </div>
    <span className="text-[10px] font-semibold text-gray-800 text-center leading-tight truncate w-full px-1">{community.name}</span>
  </div>
);

const ChampionCard = ({ champion }: any) => (
  <div className="w-[180px] bg-white border border-gray-100 rounded-[16px] p-2.5 flex items-center gap-3 shadow-[0_2px_8px_rgba(0,0,0,0.02)] cursor-pointer group active:scale-[0.98] transition-all">
    <div className="relative shrink-0">
       <img src={champion.avatar} alt={champion.name} className="w-11 h-11 rounded-full object-cover border-2 border-gray-50" />
       <div className="absolute -bottom-1 -right-1 bg-yellow-400 text-yellow-900 text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-[1.5px] border-white">
         {champion.rank}
       </div>
    </div>
    <div className="min-w-0 flex-1">
      <h3 className="font-bold text-gray-900 text-[12px] truncate group-hover:text-slate-600 transition-colors">{champion.name}</h3>
      <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none mt-0.5">{champion.sport}</p>
      <p className="text-[10px] font-medium text-gray-500 truncate mt-1"><strong className="text-gray-900">{champion.wins}</strong> wins</p>
    </div>
  </div>
);

const SuggestedCommunityCard = ({ community }: any) => (
  <div className="w-[200px] h-[120px] relative rounded-[16px] overflow-hidden shadow-sm group cursor-pointer active:scale-[0.98] transition-all">
    <div className="absolute inset-0">
      <img src={community.image} alt={community.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/10" />
    </div>
    
    <div className="absolute inset-0 p-3 flex flex-col justify-between">
      <div className="flex justify-between items-start">
         <span className="text-[9px] font-black text-slate-900 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
           <User size={10} /> {community.memberCount}
         </span>
         <button className="text-[10px] font-bold text-slate-900 bg-white px-2.5 py-1 rounded-lg active:scale-95 shadow-sm">
           Join
         </button>
      </div>
      <div>
        <h3 className="font-bold text-white text-[14px] leading-tight mb-0.5 drop-shadow-md">{community.name}</h3>
        <p className="text-[9px] font-medium text-white/80 line-clamp-1">{community.reason}</p>
      </div>
    </div>
  </div>
);

const PostCard = ({ post }: any) => (
  <div className="bg-white border border-gray-100 rounded-[24px] p-5 shadow-sm mb-4 cursor-pointer hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className="flex gap-3 items-center">
        <img src={post.avatar} alt={post.author.name} className="w-11 h-11 rounded-full object-cover border border-gray-100" />
        <div>
          <div className="font-bold text-gray-900 text-[15px]">{post.author.name}</div>
          <div className="text-[12px] font-medium text-gray-500 mt-0.5">{post.author.company} • {post.timestamp}</div>
        </div>
      </div>
      <button className="text-gray-400 hover:text-gray-600 p-1 bg-gray-50 rounded-full active:scale-95"><MoreHorizontal size={20} /></button>
    </div>
    
    <p className="text-gray-800 text-[15px] leading-relaxed mb-4">
      {post.content}
    </p>

    {post.image && (
      <div className="w-full h-[200px] rounded-[16px] overflow-hidden mb-4 border border-gray-100">
        <img src={post.image} className="w-full h-full object-cover" />
      </div>
    )}
    
    <div className="flex items-center gap-6 pt-4 border-t border-gray-50">
      <button className="flex items-center gap-2 text-gray-500 hover:text-red-500 transition-colors text-[13px] font-semibold active:scale-95">
        <Heart size={18} /> {post.likes}
      </button>
      <button className="flex items-center gap-2 text-gray-500 hover:text-blue-500 transition-colors text-[13px] font-semibold active:scale-95">
        <MessageCircle size={18} /> {post.comments}
      </button>
      <button className="flex items-center gap-2 text-gray-500 hover:text-green-500 transition-colors text-[13px] font-semibold ml-auto active:scale-95">
        <Share2 size={18} />
      </button>
    </div>
  </div>
);

// --- MAIN COMPONENT ---

export default function HomeFeedScreen({ onNavigate }: { onNavigate: (screen: string) => void }) {
  const [feedType, setFeedType] = useState<'myOrg' | 'global'>('myOrg');
  const [selectedCommunity, setSelectedCommunity] = useState<any>(null);

  // Load feed type from localStorage on mount
  useEffect(() => {
    const savedFeedType = localStorage.getItem('feedType') as 'myOrg' | 'global';
    if (savedFeedType === 'myOrg' || savedFeedType === 'global') {
      setFeedType(savedFeedType);
    }
  }, []);

  const handleFeedTypeChange = (type: 'myOrg' | 'global') => {
    setFeedType(type);
    localStorage.setItem('feedType', type);
  };

  const feedPosts = feedType === 'myOrg' ? FEED_POSTS_ORG : FEED_POSTS_GLOBAL;

  return (
    <div className="relative flex flex-col h-full bg-slate-50 font-sans overflow-hidden transition-colors duration-300">
      
      {/* 1. Header */}
      <header className="px-6 pt-12 pb-4 flex justify-between items-center bg-white sticky top-0 z-40 border-b border-gray-100 transition-colors duration-300">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 border border-gray-200">
             <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <div>
            <h1 className="text-xl font-display font-black text-gray-900 tracking-tight">CorpGames</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button className="relative w-10 h-10 rounded-full border border-gray-200 flex items-center justify-center text-gray-700 bg-white hover:bg-gray-50 transition-colors cursor-pointer active:scale-95">
            <Bell size={18} />
            {currentUser.notificationCount > 0 && (
              <span className="absolute top-2 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
            )}
          </button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto pb-[130px]">
        
        {/* 2. Welcome Card */}
        <div className="px-6 pt-4 pb-6">
          <div className="relative bg-slate-900 rounded-[24px] p-5 shadow-xl overflow-hidden cursor-pointer group active:scale-[0.99] transition-transform">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full blur-2xl -mr-10 -mt-10 pointer-events-none" />
            <h2 className="text-xl font-display font-black text-white mb-1 tracking-tight">Hi {currentUser.name}! 👋</h2>
            <p className="text-[14px] font-medium text-white/70 mb-4">Ready to get moving today?</p>
            
            <div className="flex gap-3 relative z-10">
              <div className="flex-1 bg-white/10 border border-white/10 rounded-[16px] p-3 backdrop-blur-sm group-hover:bg-white/15 transition-colors">
                <div className="text-xl font-black text-white mb-0.5">{currentUser.upcomingEventCount}</div>
                <div className="text-[10px] font-bold text-white/80 uppercase tracking-wide">Upcoming<br/>Events</div>
              </div>
              <div className="flex-1 bg-white/10 border border-white/10 rounded-[16px] p-3 backdrop-blur-sm group-hover:bg-white/15 transition-colors">
                <div className="text-xl font-black text-cyan-400 mb-0.5">+{currentUser.newMembersCount}</div>
                <div className="text-[10px] font-bold text-white/80 uppercase tracking-wide">New<br/>Members</div>
              </div>
            </div>
          </div>
        </div>

        {/* Communities Story-like strip */}
        <div className="mb-8">
           <div className="flex gap-4 overflow-x-auto px-6 pb-2 scrollbar-hide snap-x">
             <div className="w-[68px] flex flex-col items-center gap-1.5 cursor-pointer snap-start shrink-0">
                <div className="w-[60px] h-[60px] rounded-full border-2 border-dashed border-gray-300 flex items-center justify-center shrink-0">
                   <Search size={20} className="text-gray-400" />
                </div>
                <span className="text-[10px] font-semibold text-gray-500 text-center leading-tight">Discover</span>
             </div>
             {COMMUNITIES.map(comm => (
                <div key={comm.id} className="snap-start shrink-0">
                  <CommunityCard community={comm} onClick={() => setSelectedCommunity(comm)} />
                </div>
             ))}
          </div>
        </div>

        {/* 3. Challenges Section */}
        <Carousel 
          title="Active Challenges" 
          badge={CHALLENGES.length.toString()}
          items={CHALLENGES} 
          renderItem={(challenge: any) => <ChallengeCard challenge={challenge} />}
          onViewAll={() => {}}
        />

        {/* 4. Events Section */}
        <Carousel 
          title="Upcoming Events" 
          badge={EVENTS.length.toString()}
          items={EVENTS} 
          renderItem={(event: any) => <EventCard event={event} />}
          onViewAll={() => {}}
        />

        {/* 6. Corporate Champions Section */}
        <Carousel 
          title="Corporate Champions" 
          items={CHAMPIONS} 
          renderItem={(champ: any) => <ChampionCard champion={champ} />}
        />

        {/* 7. Suggested Communities Section */}
        <Carousel 
          title="Suggested For You" 
          items={SUGGESTED_COMMUNITIES} 
          renderItem={(comm: any) => <SuggestedCommunityCard community={comm} />}
        />

        {/* 8. Feed Section */}
        <div className="mb-8">
          <div className="px-6 mb-5">
            <h2 className="text-[20px] font-bold font-display text-gray-900 tracking-tight mb-4">Activity Feed</h2>
            
            {/* Feed Toggle */}
            <div className="bg-gray-100 p-1.5 rounded-[16px] flex mb-2">
              <button
                onClick={() => handleFeedTypeChange('myOrg')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${feedType === 'myOrg' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                My Organization
              </button>
              <button
                onClick={() => handleFeedTypeChange('global')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${feedType === 'global' ? 'bg-white text-gray-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
              >
                Global
              </button>
            </div>
          </div>
          
          <div className="px-6 pb-6">
            {feedPosts.length === 0 ? (
              <div className="text-center py-10 bg-white rounded-[24px] border border-gray-100">
                <p className="text-gray-500 font-medium">No posts yet</p>
                <button className="mt-2 text-slate-700 font-bold text-sm">Write a post</button>
              </div>
            ) : (
              <AnimatePresence mode="wait">
                <motion.div 
                  key={feedType}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                >
                  {feedPosts.map((post) => (
                    <PostCard key={post.id} post={post} />
                  ))}
                  
                  <div className="py-4 text-center">
                     <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">You're all caught up!</span>
                  </div>
                </motion.div>
              </AnimatePresence>
            )}
          </div>
        </div>

      </div>

      {/* Community Modal */}
      <AnimatePresence>
        {selectedCommunity && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-end sm:items-center justify-center sm:p-6"
            onClick={() => setSelectedCommunity(null)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white w-full sm:max-w-md rounded-t-[32px] sm:rounded-[32px] p-6 shadow-2xl overflow-hidden relative border border-gray-100"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-6 sm:hidden" />
              
              <div className="flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full border-[3px] border-slate-200 p-1 mb-4 shadow-sm relative">
                  <div className="w-full h-full rounded-full overflow-hidden bg-gray-100 relative">
                    <img src={selectedCommunity.image} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-black/30 flex items-center justify-center text-3xl">
                      {selectedCommunity.emoji}
                    </div>
                  </div>
                  <div className="absolute -bottom-2 -right-2 bg-white rounded-full p-1 border border-gray-100">
                    <div className="bg-blue-100 text-blue-600 p-1.5 rounded-full">
                       <MapPin size={14} />
                    </div>
                  </div>
                </div>
                
                <h3 className="text-2xl font-display font-black text-gray-900 tracking-tight mb-1">{selectedCommunity.name} Community</h3>
                <p className="text-[13px] font-medium text-gray-500 mb-6 max-w-[280px]">
                  Join {selectedCommunity.memberCount} members in your organization who love {selectedCommunity.name.toLowerCase()}!
                </p>
                
                <div className="flex gap-4 w-full mb-6">
                  <div className="flex-1 bg-gray-50 rounded-[16px] p-3 text-center border border-gray-100">
                     <div className="text-xl font-black text-gray-900 mb-0.5">{selectedCommunity.memberCount}</div>
                     <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Members</div>
                  </div>
                  <div className="flex-1 bg-gray-50 rounded-[16px] p-3 text-center border border-gray-100">
                     <div className="text-xl font-black text-gray-900 mb-0.5">{selectedCommunity.eventsPerMonth}</div>
                     <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Events/Mo</div>
                  </div>
                </div>
                
                <button 
                  className="w-full py-3.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[15px] rounded-xl active:scale-95 transition-all shadow-sm flex items-center justify-center gap-2 mb-3"
                  onClick={() => setSelectedCommunity(null)}
                >
                  <User size={18} /> Join Community
                </button>
                <button 
                  className="text-[13px] font-bold text-gray-500 hover:text-gray-700 transition-colors"
                  onClick={() => setSelectedCommunity(null)}
                >
                  Maybe Later
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Bottom Nav */}
      <div className="absolute bottom-6 left-0 right-0 flex justify-center z-50 pointer-events-none px-6">
         <div className="bg-slate-900 backdrop-blur-xl rounded-[32px] p-2 flex items-center gap-2 shadow-2xl pointer-events-auto">
            
            {/* Active Tab */}
            <button className="bg-white text-slate-900 px-5 py-3 rounded-full flex items-center gap-2 shadow-sm transition-transform active:scale-95" onClick={() => onNavigate('home')}>
               <Home size={18} strokeWidth={2.5} />
               <span className="text-[11px] font-black uppercase tracking-wider">Home</span>
            </button>

            {/* Inactive Tabs */}
            <button className="w-[46px] h-[46px] rounded-full hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition-colors">
               <Search size={18} strokeWidth={2.5} />
            </button>
            
            <button className="relative w-[46px] h-[46px] rounded-full hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition-colors">
               <MessageSquare size={18} strokeWidth={2.5} />
               <div className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border border-slate-900" />
            </button>
            
            <button className="w-[46px] h-[46px] rounded-full hover:bg-white/10 text-white/50 hover:text-white flex items-center justify-center transition-colors" onClick={() => onNavigate('profile')}>
               <User size={18} strokeWidth={2.5} />
            </button>

         </div>
      </div>
    </div>
  );
}
