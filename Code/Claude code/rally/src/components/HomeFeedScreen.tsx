import { useState, useEffect } from 'react';
import { Bell, MapPin, ChevronRight, ArrowRight, Search, Heart, MessageCircle, Share2, MoreHorizontal, Users, Flame, Trophy, Sparkles, Plus, Check } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import type { Navigate } from '../types';
import {
  currentUser,
  CHALLENGES,
  EVENTS,
  COMMUNITIES,
  CHAMPIONS,
  SUGGESTED_COMMUNITIES,
  FEED_POSTS_ORG,
  FEED_POSTS_GLOBAL,
  IMAGES,
  rankByInterests,
  PEER_LEADERBOARD,
  COMPANY_LEADERBOARD,
} from '../data';
import FloatingNav from './FloatingNav';

// --- REUSABLE SECTION HEADER ---
const SectionHeader = ({ title, badge, onViewAll, icon: Icon }: any) => (
  <div className="flex justify-between items-center px-5 mb-4">
    <div className="flex items-center gap-2">
      {Icon && (
        <span className="w-7 h-7 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green)]">
          <Icon size={15} strokeWidth={2.5} />
        </span>
      )}
      <h2 className="text-[18px] font-bold font-display text-gray-900 tracking-tight">{title}</h2>
      {badge && (
        <span className="glass-green text-[var(--color-brand-green-dark)] text-[10px] font-black px-2 py-0.5 rounded-full">{badge}</span>
      )}
    </div>
    {onViewAll && (
      <button onClick={onViewAll} className="text-[12px] font-bold text-[var(--color-brand-green)] hover:text-[var(--color-brand-green-dark)] transition-colors flex items-center gap-0.5">
        View All <ChevronRight size={14} />
      </button>
    )}
  </div>
);

const Rail = ({ children }: any) => (
  <div className="flex gap-3.5 overflow-x-auto pb-3 scrollbar-hide snap-x snap-mandatory px-5">
    {children}
  </div>
);

// --- CARDS ---
// Swipeable challenge card (smaller, like the original)
const ChallengeCard = ({ challenge, onClick }: any) => (
  <button onClick={onClick} className="snap-start shrink-0 w-[200px] h-[140px] relative rounded-[22px] overflow-hidden shadow-[0_6px_20px_rgba(74,87,56,0.12)] group text-left active:scale-[0.98] transition-all">
    <div className="absolute inset-0">
      <img src={challenge.image} alt={challenge.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-brand-green-dark)]/95 via-[var(--color-brand-green-dark)]/30 to-black/10" />
    </div>
    <div className="absolute inset-0 p-3 flex flex-col justify-end">
      <span className="absolute top-2.5 left-2.5 text-[9px] font-black text-white glass-tile px-2 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
        <Check size={10} strokeWidth={3} /> Joined
      </span>
      <h3 className="font-bold text-white text-[13px] leading-tight mb-2 truncate drop-shadow-md">{challenge.name}</h3>
      <div className="flex justify-between text-[9px] font-bold text-white/80 mb-1 uppercase tracking-wide">
        <span>{challenge.daysRemaining}d left</span>
        <span>{challenge.progress}%</span>
      </div>
      <div className="w-full glass-tile rounded-full h-1.5">
        <div className="bg-[var(--color-brand-lime)] h-1.5 rounded-full shadow-[0_0_10px_rgba(196,214,160,0.6)]" style={{ width: `${challenge.progress}%` }} />
      </div>
    </div>
  </button>
);

const EventCard = ({ event, onClick }: any) => {
  const [mon, day] = event.date.split(' ');
  const full = event.spotsFilled >= event.spotsTotal;
  return (
    <button onClick={onClick} className="snap-start shrink-0 w-[280px] h-[104px] glass-soft rounded-[20px] p-2.5 flex gap-3 shadow-[0_6px_20px_rgba(74,87,56,0.08)] text-left active:scale-[0.98] transition-transform">
      <div className="w-[74px] h-full rounded-[14px] overflow-hidden relative shrink-0">
        <img src={event.image || IMAGES.padelArenaCard} className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[var(--color-brand-green-dark)]/45" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
          <span className="text-[9px] font-black uppercase tracking-widest">{mon}</span>
          <span className="text-[20px] font-display font-black leading-none">{day}</span>
        </div>
      </div>
      <div className="flex-1 min-w-0 flex flex-col justify-center py-1 pr-1">
        <h4 className="font-bold text-gray-900 text-[14px] truncate mb-0.5">{event.title}</h4>
        <p className="text-[11px] font-medium text-gray-500 flex items-center truncate">
          <MapPin size={11} className="mr-1 shrink-0 text-[var(--color-brand-green)]" /> {event.location} • {event.time}
        </p>
        <div className="flex items-center justify-between mt-2.5">
          <div className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">
            <span className="text-[var(--color-brand-green-dark)]">{event.spotsFilled}</span>/{event.spotsTotal} spots
          </div>
          <span className={`text-[10px] font-bold px-3 py-1 rounded-lg ${full ? 'bg-gray-100 text-gray-400' : 'bg-[var(--color-brand-green)] text-white'}`}>
            {full ? 'Full' : 'Join'}
          </span>
        </div>
      </div>
    </button>
  );
};

const CommunityBubble = ({ community, onClick }: any) => (
  <button onClick={onClick} className="snap-start shrink-0 w-[70px] flex flex-col items-center gap-1.5 active:scale-95 transition-transform group">
    <div className="w-[62px] h-[62px] rounded-full p-[2.5px] bg-gradient-to-tr from-[var(--color-brand-green)] via-[var(--color-brand-green-light)] to-[var(--color-brand-lime)] shadow-[0_4px_12px_rgba(91,107,69,0.25)]">
      <div className="w-full h-full rounded-full border-2 border-white overflow-hidden relative bg-gray-50">
        <img src={community.image} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
        <div className="absolute inset-0 bg-black/15 flex items-center justify-center text-xl">{community.emoji}</div>
      </div>
    </div>
    <span className="text-[10px] font-semibold text-gray-800 text-center leading-tight truncate w-full px-0.5">{community.name}</span>
  </button>
);

const ChampionCard = ({ champion, onClick }: any) => (
  <button onClick={onClick} className="snap-start shrink-0 w-[210px] glass-soft rounded-[18px] p-3 flex items-center gap-3 shadow-[0_4px_16px_rgba(74,87,56,0.07)] text-left active:scale-[0.98] transition-all">
    <div className="relative shrink-0">
      <img src={champion.avatar} alt={champion.name} className="w-12 h-12 rounded-full object-cover border-2 border-white" />
      <div className="absolute -bottom-1 -right-1 bg-[var(--color-brand-lime)] text-[var(--color-brand-green-dark)] text-[9px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
        {champion.rank}
      </div>
    </div>
    <div className="min-w-0 flex-1">
      <h3 className="font-bold text-gray-900 text-[13px] truncate">{champion.name}</h3>
      <div className="flex items-center gap-1 mt-0.5">
        <span className="text-[9px] font-black text-white bg-[var(--color-brand-green)] px-1.5 py-0.5 rounded uppercase tracking-wide">{champion.sport}</span>
      </div>
      <p className="text-[10px] font-semibold text-gray-500 truncate mt-1">{champion.dept} • {champion.company}</p>
      <p className="text-[10px] font-medium text-gray-400 mt-0.5"><strong className="text-[var(--color-brand-green-dark)]">{champion.wins}</strong> wins</p>
    </div>
  </button>
);

const SuggestedCard = ({ community, onClick }: any) => (
  <button onClick={onClick} className="snap-start shrink-0 w-[210px] h-[124px] relative rounded-[20px] overflow-hidden shadow-[0_6px_20px_rgba(74,87,56,0.12)] group text-left active:scale-[0.98] transition-all">
    <div className="absolute inset-0">
      <img src={community.image} alt={community.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-[var(--color-brand-green-dark)]/95 via-[var(--color-brand-green-dark)]/30 to-black/10" />
    </div>
    <div className="absolute inset-0 p-3.5 flex flex-col justify-between">
      <div className="flex justify-between items-start">
        <span className="text-[9px] font-black text-white glass-tile px-2 py-0.5 rounded-full uppercase tracking-widest flex items-center gap-1">
          <Users size={10} /> {community.memberCount}
        </span>
        <span className="text-[10px] font-bold text-[var(--color-brand-green-dark)] bg-white px-2.5 py-1 rounded-lg shadow-sm">Join</span>
      </div>
      <div>
        <h3 className="font-bold text-white text-[14px] leading-tight mb-0.5 drop-shadow-md">{community.name}</h3>
        <p className="text-[9px] font-medium text-white/80 line-clamp-1">{community.reason}</p>
      </div>
    </div>
  </button>
);

const PostCard = ({ post }: any) => (
  <div className="glass-soft rounded-[24px] p-5 shadow-[0_4px_16px_rgba(74,87,56,0.06)] mb-4">
    <div className="flex justify-between items-start mb-4">
      <div className="flex gap-3 items-center">
        <img src={post.avatar} alt={post.author.name} className="w-11 h-11 rounded-full object-cover border-2 border-white" />
        <div>
          <div className="font-bold text-gray-900 text-[15px]">{post.author.name}</div>
          <div className="text-[12px] font-medium text-gray-500 mt-0.5">{post.author.company} • {post.timestamp}</div>
        </div>
      </div>
      <button className="text-gray-400 hover:text-gray-600 p-1.5 glass-green rounded-full active:scale-95"><MoreHorizontal size={18} /></button>
    </div>
    <p className="text-gray-800 text-[15px] leading-relaxed mb-4">{post.content}</p>
    {post.image && (
      <div className="w-full h-[200px] rounded-[16px] overflow-hidden mb-4">
        <img src={post.image} className="w-full h-full object-cover" />
      </div>
    )}
    <div className="flex items-center gap-6 pt-4 border-t border-black/5">
      <button className="flex items-center gap-2 text-gray-500 hover:text-[var(--color-brand-green)] transition-colors text-[13px] font-semibold active:scale-95">
        <Heart size={18} /> {post.likes}
      </button>
      <button className="flex items-center gap-2 text-gray-500 hover:text-[var(--color-brand-green)] transition-colors text-[13px] font-semibold active:scale-95">
        <MessageCircle size={18} /> {post.comments}
      </button>
      <button className="flex items-center gap-2 text-gray-500 hover:text-[var(--color-brand-green)] transition-colors text-[13px] font-semibold ml-auto active:scale-95">
        <Share2 size={18} />
      </button>
    </div>
  </div>
);

// --- MAIN ---
export default function HomeFeedScreen({ navigate, interests }: { navigate: Navigate; interests?: string[] }) {
  const [feedType, setFeedType] = useState<'myOrg' | 'global'>('myOrg');
  const [leaderboardTab, setLeaderboardTab] = useState<'company' | 'global'>('company');
  const [showCreateEvent, setShowCreateEvent] = useState(false);
  const [eventForm, setEventForm] = useState({
    name: '',
    date: '',
    time: '',
    location: '',
    description: '',
    sport: 'Tennis',
  });

  const communities = rankByInterests(COMMUNITIES, interests);
  const challenges = rankByInterests(CHALLENGES, interests);
  const events = rankByInterests(EVENTS, interests);
  const suggested = rankByInterests(SUGGESTED_COMMUNITIES, interests);

  useEffect(() => {
    const saved = localStorage.getItem('feedType') as 'myOrg' | 'global';
    if (saved === 'myOrg' || saved === 'global') setFeedType(saved);
  }, []);

  const handleFeedTypeChange = (type: 'myOrg' | 'global') => {
    setFeedType(type);
    localStorage.setItem('feedType', type);
  };

  const handleCreateEvent = () => {
    if (!eventForm.name || !eventForm.date || !eventForm.time || !eventForm.location) {
      alert('Please fill in all required fields');
      return;
    }

    const newEvent = {
      id: `e${Date.now()}`,
      title: eventForm.name,
      date: eventForm.date,
      time: eventForm.time,
      location: eventForm.location,
      about: eventForm.description,
      sport: eventForm.sport,
      difficulty: 'Intermediate',
      spotsTotal: 10,
      spotsFilled: 0,
      organizer: currentUser.name,
      image: EVENTS[0].image,
      tags: [eventForm.sport],
    };

    navigate('event', newEvent);
    setShowCreateEvent(false);
    setEventForm({ name: '', date: '', time: '', location: '', description: '', sport: 'Tennis' });
  };

  const feedPosts = feedType === 'myOrg' ? FEED_POSTS_ORG : FEED_POSTS_GLOBAL;

  return (
    <div className="relative flex flex-col h-full bg-[var(--color-brand-cream)] font-sans overflow-hidden">
      {/* Header */}
      <header className="px-5 pt-12 pb-4 flex justify-between items-center glass-soft sticky top-0 z-40 border-b border-black/5">
        <button onClick={() => navigate('profile')} className="flex items-center gap-3 active:scale-95 transition-transform">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-[var(--color-brand-lime)]">
            <img src={currentUser.avatar} alt="Profile" className="w-full h-full object-cover" />
          </div>
          <h1 className="text-xl font-display font-black text-[var(--color-brand-green-dark)] tracking-tight">Rally</h1>
        </button>
        <button onClick={() => navigate('messages')} className="relative w-10 h-10 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green-dark)] active:scale-95 transition-transform">
          <Bell size={18} />
          {currentUser.notificationCount > 0 && (
            <span className="absolute top-2 right-2.5 w-2 h-2 bg-[var(--color-brand-green)] rounded-full border-2 border-white" />
          )}
        </button>
      </header>

      <div className="flex-1 overflow-y-auto pb-[130px]">
        {/* HERO */}
        <div className="px-5 pt-5 pb-6">
          <div
            className="relative w-full text-left rounded-[40px] p-6 overflow-hidden shadow-[0_16px_40px_rgba(74,87,56,0.3)] active:scale-[0.99] transition-all duration-300 backdrop-blur-sm dark:backdrop-blur-md"
            style={{ background: 'linear-gradient(140deg, #6B7C50 0%, #5B6B45 45%, #4A5738 100%)' }}
          >
            {/* Dark mode gradient overlay */}
            <div className="absolute inset-0 bg-gradient-to-b dark:from-[var(--color-brand-green)]/20 dark:via-[var(--color-brand-green-dark)]/10 dark:to-transparent opacity-0 dark:opacity-100 transition-opacity pointer-events-none" />

            {/* Glassmorphic backdrop in dark mode */}
            <div className="absolute inset-0 dark:bg-[rgba(26,29,24,0.4)] opacity-0 dark:opacity-100 rounded-[40px] pointer-events-none" />

            <div className="absolute -top-10 -right-8 w-40 h-40 bg-[var(--color-brand-lime)]/20 rounded-full blur-3xl pointer-events-none dark:bg-[var(--color-brand-green)]/15" />
            <div className="absolute -bottom-12 -left-6 w-32 h-32 bg-white/5 rounded-full blur-2xl pointer-events-none dark:bg-[var(--color-brand-green)]/10" />

            <div className="relative z-10">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-black text-[var(--color-brand-lime)] uppercase tracking-[0.2em]">Tuesday · 22 Jun</span>
                <span className="flex items-center gap-1 glass-tile text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                  <Flame size={12} className="text-[var(--color-brand-lime)]" /> {currentUser.streak} day streak
                </span>
              </div>

              <h2 className="text-[30px] leading-[1.05] font-display font-black text-white tracking-tight mb-1">Hi {currentUser.name}! 👋</h2>
              <p className="text-[14px] font-medium text-white/70 mb-5">Ready to get moving today?</p>

              <div className="grid grid-cols-3 gap-2.5 mb-5">
                <div className="glass-tile rounded-[16px] p-3">
                  <div className="text-[22px] font-black text-white leading-none mb-1">{currentUser.upcomingEventCount}</div>
                  <div className="text-[9px] font-bold text-white/70 uppercase tracking-wide leading-tight">Upcoming<br />Events</div>
                </div>
                <div className="glass-tile rounded-[16px] p-3">
                  <div className="text-[22px] font-black text-[var(--color-brand-lime)] leading-none mb-1">+{currentUser.newMembersCount}</div>
                  <div className="text-[9px] font-bold text-white/70 uppercase tracking-wide leading-tight">New<br />Members</div>
                </div>
                <div className="glass-tile rounded-[16px] p-3">
                  <div className="text-[22px] font-black text-white leading-none mb-1">#{currentUser.rank}</div>
                  <div className="text-[9px] font-bold text-white/70 uppercase tracking-wide leading-tight">Your<br />Rank</div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-white rounded-full pl-5 pr-2 py-2">
                <span className="text-[14px] font-bold text-[var(--color-brand-green-dark)]">Find a match near you</span>
                <span className="w-9 h-9 rounded-full bg-[var(--color-brand-green)] flex items-center justify-center text-white">
                  <ArrowRight size={18} strokeWidth={2.5} />
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Community strip */}
        <div className="mb-7">
          <SectionHeader title="Your Communities" icon={Users} onViewAll={() => navigate('explore')} />
          <div className="flex gap-3.5 overflow-x-auto px-5 pb-3 scrollbar-hide snap-x">
            <button onClick={() => navigate('explore')} className="snap-start shrink-0 w-[70px] flex flex-col items-center gap-1.5 active:scale-95 transition-transform">
              <div className="w-[62px] h-[62px] rounded-full border-2 border-dashed border-[var(--color-brand-green)]/40 flex items-center justify-center glass-green">
                <Search size={20} className="text-[var(--color-brand-green)]" />
              </div>
              <span className="text-[10px] font-semibold text-gray-500 text-center leading-tight">Discover</span>
            </button>
            {communities.map((comm) => (
              <CommunityBubble key={comm.id} community={comm} onClick={() => navigate('community', comm)} />
            ))}
          </div>
        </div>

        {/* Active Challenges */}
        <div className="mb-7">
          <SectionHeader title="Active Challenges" icon={Flame} badge={challenges.length.toString()} onViewAll={() => navigate('explore')} />
          <Rail>
            {challenges.map((c) => (
              <ChallengeCard key={c.id} challenge={c} onClick={() => navigate('challenge', c)} />
            ))}
          </Rail>
        </div>

        {/* Upcoming Events */}
        <div className="mb-7">
          <SectionHeader title="Upcoming Events" icon={MapPin} badge={events.length.toString()} onViewAll={() => navigate('explore')} />
          <Rail>
            {events.map((e) => (
              <EventCard key={e.id} event={e} onClick={() => navigate('event', e)} />
            ))}
          </Rail>
        </div>

        {/* Corporate Champions */}
        <div className="mb-7">
          <SectionHeader title="Corporate Champions" icon={Trophy} />
          <Rail>
            {CHAMPIONS.map((ch) => (
              <ChampionCard key={ch.id} champion={ch} onClick={() => navigate('profile', ch)} />
            ))}
          </Rail>
        </div>

        {/* Suggested */}
        <div className="mb-7">
          <SectionHeader title="Suggested For You" icon={Sparkles} onViewAll={() => navigate('explore')} />
          <Rail>
            {suggested.map((c) => (
              <SuggestedCard key={c.id} community={c} onClick={() => navigate('community', c)} />
            ))}
          </Rail>
        </div>

        {/* Leaderboard */}
        <div className="mb-8">
          <div className="px-5 mb-5">
            <div className="flex items-center gap-2 mb-4">
              <span className="w-7 h-7 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green)]">
                <Trophy size={15} strokeWidth={2.5} />
              </span>
              <h2 className="text-[18px] font-bold font-display text-gray-900 tracking-tight">Leaderboard</h2>
            </div>
            <div className="glass-green p-1.5 rounded-[16px] flex">
              <button
                onClick={() => setLeaderboardTab('company')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${leaderboardTab === 'company' ? 'bg-[var(--color-brand-green)] text-white shadow-sm' : 'text-[var(--color-brand-green-dark)]/70'}`}
              >
                Your Company
              </button>
              <button
                onClick={() => setLeaderboardTab('global')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${leaderboardTab === 'global' ? 'bg-[var(--color-brand-green)] text-white shadow-sm' : 'text-[var(--color-brand-green-dark)]/70'}`}
              >
                All Companies
              </button>
            </div>
          </div>

          <div className="px-5">
            <AnimatePresence mode="wait">
              <motion.div
                key={leaderboardTab}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-2.5"
              >
                {leaderboardTab === 'company' ? (
                  // Peer leaderboard
                  <>
                    {PEER_LEADERBOARD.map((peer) => (
                      <div key={peer.rank} className="glass-soft rounded-[18px] p-3.5 flex items-center gap-3 shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-black shrink-0 ${peer.rank === 1 ? 'bg-[var(--color-brand-lime)] text-[var(--color-brand-green-dark)]' : 'glass-green text-[var(--color-brand-green-dark)]'}`}>
                          {peer.rank}
                        </span>
                        <img src={peer.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-white" />
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-bold text-gray-900 truncate">{peer.name}</div>
                          <div className="text-[11px] font-medium text-gray-500 truncate">{peer.dept}</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[13px] font-black text-[var(--color-brand-green-dark)]">{peer.socialScore.toLocaleString()}</div>
                          <div className="text-[9px] font-bold text-gray-400">Score</div>
                        </div>
                      </div>
                    ))}
                  </>
                ) : (
                  // Company leaderboard
                  <>
                    {COMPANY_LEADERBOARD.map((comp) => (
                      <div key={comp.rank} className="glass-soft rounded-[18px] p-3.5 flex items-center gap-3 shadow-[0_4px_16px_rgba(74,87,56,0.06)]">
                        <span className={`w-8 h-8 rounded-full flex items-center justify-center text-[12px] font-black shrink-0 ${comp.rank === 1 ? 'bg-[var(--color-brand-lime)] text-[var(--color-brand-green-dark)]' : 'glass-green text-[var(--color-brand-green-dark)]'}`}>
                          {comp.rank}
                        </span>
                        <div className="w-10 h-10 rounded-full bg-[var(--color-brand-green)]/10 flex items-center justify-center text-[20px] shrink-0">
                          {comp.emoji}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="text-[13px] font-bold text-gray-900 truncate">{comp.company}</div>
                          <div className="text-[11px] font-medium text-gray-500">{comp.memberCount.toLocaleString()} members</div>
                        </div>
                        <div className="text-right shrink-0">
                          <div className="text-[13px] font-black text-[var(--color-brand-green-dark)]">{comp.avgScore.toLocaleString()}</div>
                          <div className="text-[9px] font-bold text-gray-400">Avg Score</div>
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Activity Feed */}
        <div className="mb-8">
          <div className="px-5 mb-5">
            <h2 className="text-[20px] font-bold font-display text-gray-900 tracking-tight mb-4">Activity Feed</h2>
            <div className="glass-green p-1.5 rounded-[16px] flex">
              <button
                onClick={() => handleFeedTypeChange('myOrg')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${feedType === 'myOrg' ? 'bg-[var(--color-brand-green)] text-white shadow-sm' : 'text-[var(--color-brand-green-dark)]/70'}`}
              >
                My Organization
              </button>
              <button
                onClick={() => handleFeedTypeChange('global')}
                className={`flex-1 py-2.5 text-[13px] font-bold rounded-[12px] transition-all ${feedType === 'global' ? 'bg-[var(--color-brand-green)] text-white shadow-sm' : 'text-[var(--color-brand-green-dark)]/70'}`}
              >
                Global
              </button>
            </div>
          </div>

          <div className="px-5">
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
          </div>
        </div>
      </div>

      {/* Floating compose */}
      <button
        onClick={() => setShowCreateEvent(true)}
        className="absolute bottom-28 right-6 z-40 w-14 h-14 rounded-full bg-[var(--color-brand-green)] text-white flex items-center justify-center shadow-[0_10px_28px_rgba(91,107,69,0.5)] active:scale-95 transition-transform hover:bg-[var(--color-brand-green-dark)]"
      >
        <Plus size={26} strokeWidth={2.5} />
      </button>

      {/* Event Creation Modal */}
      <AnimatePresence>
        {showCreateEvent && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setShowCreateEvent(false)}
              className="fixed inset-0 bg-black/40 z-50"
            />

            {/* Modal */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 pointer-events-none"
            >
              <div className="pointer-events-auto bg-[var(--color-brand-cream)] rounded-[28px] shadow-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-[22px] font-display font-black text-gray-900">Create Event</h2>
                    <button
                      onClick={() => setShowCreateEvent(false)}
                      className="w-8 h-8 rounded-full glass-green flex items-center justify-center text-[var(--color-brand-green-dark)] active:scale-95"
                    >
                      ✕
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* Event Name */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Event Name *</label>
                      <input
                        type="text"
                        placeholder="e.g., Tennis Tournament"
                        value={eventForm.name}
                        onChange={(e) => setEventForm({ ...eventForm, name: e.target.value })}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-green)]"
                      />
                    </div>

                    {/* Date */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Date *</label>
                      <input
                        type="date"
                        value={eventForm.date}
                        onChange={(e) => setEventForm({ ...eventForm, date: e.target.value })}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium focus:outline-none focus:border-[var(--color-brand-green)]"
                      />
                    </div>

                    {/* Time */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Time *</label>
                      <input
                        type="time"
                        value={eventForm.time}
                        onChange={(e) => setEventForm({ ...eventForm, time: e.target.value })}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium focus:outline-none focus:border-[var(--color-brand-green)]"
                      />
                    </div>

                    {/* Location */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Location *</label>
                      <input
                        type="text"
                        placeholder="e.g., Central Park"
                        value={eventForm.location}
                        onChange={(e) => setEventForm({ ...eventForm, location: e.target.value })}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-green)]"
                      />
                    </div>

                    {/* Sport/Category */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Sport / Category</label>
                      <select
                        value={eventForm.sport}
                        onChange={(e) => setEventForm({ ...eventForm, sport: e.target.value })}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium focus:outline-none focus:border-[var(--color-brand-green)]"
                      >
                        <option>Tennis</option>
                        <option>Football</option>
                        <option>Basketball</option>
                        <option>Running</option>
                        <option>Fitness</option>
                        <option>Yoga</option>
                        <option>Cycling</option>
                        <option>Other</option>
                      </select>
                    </div>

                    {/* Description */}
                    <div>
                      <label className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2 block">Description</label>
                      <textarea
                        placeholder="Tell people about this event..."
                        value={eventForm.description}
                        onChange={(e) => setEventForm({ ...eventForm, description: e.target.value })}
                        rows={3}
                        className="w-full px-4 py-3 rounded-[14px] border border-gray-200 text-[14px] font-medium placeholder-gray-400 focus:outline-none focus:border-[var(--color-brand-green)] resize-none"
                      />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 mt-6">
                      <button
                        onClick={() => setShowCreateEvent(false)}
                        className="flex-1 py-3 rounded-full border-2 border-gray-300 text-[14px] font-bold text-gray-900 active:scale-95 transition-transform"
                      >
                        Cancel
                      </button>
                      <motion.button
                        onClick={handleCreateEvent}
                        whileTap={{ scale: 0.98 }}
                        className="flex-1 py-3 rounded-full bg-[var(--color-brand-green)] text-white text-[14px] font-bold shadow-[0_8px_24px_rgba(91,107,69,0.35)] active:scale-95 transition-transform"
                      >
                        Create Event
                      </motion.button>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      <FloatingNav active="home" navigate={navigate} />
    </div>
  );
}
