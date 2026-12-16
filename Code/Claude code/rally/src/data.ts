import tennisPostImg from './assets/images/tennis_match_post_1782986254837.jpg';
import fitnessSprintImg from './assets/images/fitness_sprint_post_1782986287229.jpg';
import fitnessCategoryImg from './assets/images/fitness_category_1782982641192.jpg';
import activityCategoryImg from './assets/images/activity_category_1782982665527.jpg';
import sportsCategoryImg from './assets/images/sports_category_1782982626207.jpg';
import padelArenaCard from './assets/images/padel_arena_card_1782975512687.jpg';
import tennisCourtBg from './assets/images/tennis_court_bg_1782975472536.jpg';
import gamingCategoryImg from './assets/images/gaming_category_1782982652533.jpg';
import readingCategoryImg from './assets/images/reading_category_1782982676089.jpg';
import photographyCategoryImg from './assets/images/photography_category_1782982698123.jpg';
import musicCategoryImg from './assets/images/music_category_1782982687539.jpg';
import cookingCategoryImg from './assets/images/cooking_category_1782982714257.jpg';
import sportsGroupBg from './assets/images/sports_group_bg_1782976550176.jpg';
import corporateSocializingBg from './assets/images/corporate_socializing_bg_1782976564735.jpg';
import eventNetworkingBg from './assets/images/event_networking_bg_1782976535589.jpg';
import indianColleaguesSocializing from './assets/images/indian_colleagues_socializing_1782979280527.jpg';
import indianEventNetworking from './assets/images/indian_event_networking_1782979262259.jpg';

export const IMAGES = {
  tennisPostImg,
  fitnessSprintImg,
  fitnessCategoryImg,
  activityCategoryImg,
  sportsCategoryImg,
  padelArenaCard,
  tennisCourtBg,
  gamingCategoryImg,
  readingCategoryImg,
  photographyCategoryImg,
  musicCategoryImg,
  cookingCategoryImg,
  sportsGroupBg,
  corporateSocializingBg,
  eventNetworkingBg,
  indianColleaguesSocializing,
  indianEventNetworking,
};

// Ranks a list so items matching the user's onboarding interests come first.
// Stable: ties keep their original order.
export function rankByInterests<T extends { tags?: string[] }>(items: T[], interests?: string[]): T[] {
  if (!interests || interests.length === 0) return items;
  const set = new Set(interests.map((i) => i.toLowerCase()));
  const score = (it: T) => (it.tags || []).reduce((n, t) => n + (set.has(t.toLowerCase()) ? 1 : 0), 0);
  return items
    .map((it, i) => ({ it, i, s: score(it) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .map((x) => x.it);
}

export const currentUser = {
  name: 'Sarah',
  fullName: 'Sarah Menon',
  title: 'Product Designer',
  company: 'Acme Corp',
  dept: 'Design',
  notificationCount: 3,
  upcomingEventCount: 2,
  newMembersCount: 15,
  streak: 6,
  rank: 8,
  avatar: 'https://i.pravatar.cc/150?img=5',
};

export const CHALLENGES = [
  { id: 'c1', name: 'Fitness Sprint 30', sport: 'Fitness', daysRemaining: 15, totalDays: 30, participantCount: 234, userRank: 12, progress: 50, image: fitnessCategoryImg,
    tags: ['Gym', 'HIIT', 'CrossFit', 'Running'],
    description: 'A 30-day company-wide push to build a consistent movement habit. Log a workout every day to climb the leaderboard.' },
  { id: 'c2', name: 'Weekly Step Count', sport: 'Activity', daysRemaining: 2, totalDays: 7, participantCount: 89, userRank: 5, progress: 85, image: activityCategoryImg,
    tags: ['Walking', 'Running', 'Hiking'],
    description: 'Hit 70k steps this week. Sync your tracker and watch the team totals rise in real time.' },
  { id: 'c3', name: 'Yoga Master', sport: 'Fitness', daysRemaining: 10, totalDays: 30, participantCount: 150, userRank: 42, progress: 33, image: fitnessCategoryImg,
    tags: ['Yoga', 'Pilates'],
    description: 'Roll out the mat daily. Complete 30 guided sessions to earn the Yoga Master badge.' },
];

export const EVENTS = [
  { id: 'e1', title: 'Tennis @ Pune Courts', date: 'Jul 10', time: '18:30', location: 'Pune Courts', spotsTotal: 10, spotsFilled: 8, organizer: 'Rahul Sharma', sport: 'Tennis', difficulty: 'Intermediate', image: tennisCourtBg,
    tags: ['Tennis', 'Padel'],
    about: 'Casual doubles rotation followed by drinks. Bring your own racket; balls provided. All intermediate players welcome.' },
  { id: 'e2', title: 'Corporate Badminton', date: 'Jul 12', time: '19:00', location: 'Kanteerava', spotsTotal: 16, spotsFilled: 16, organizer: 'Karan M.', sport: 'Badminton', difficulty: 'All Levels', image: sportsGroupBg,
    tags: ['Badminton', 'Squash'],
    about: 'Inter-department knockout. Shuttles and courts booked for two hours. Grab a teammate and rally for the trophy.' },
  { id: 'e3', title: 'Morning Run Club', date: 'Jul 15', time: '06:00', location: 'Cubbon Park', spotsTotal: 50, spotsFilled: 22, organizer: 'Anjali T.', sport: 'Running', difficulty: 'Beginner', image: fitnessSprintImg,
    tags: ['Running', 'Hiking'],
    about: 'An easy 5k loop around the park to start the day. Beginner friendly pacers on hand. Coffee run afterwards.' },
  { id: 'e4', title: 'Board Game Night', date: 'Jul 11', time: '18:00', location: 'The Lounge, 4F', spotsTotal: 24, spotsFilled: 14, organizer: 'Meera D.', sport: 'Social', difficulty: 'All Levels', image: corporateSocializingBg,
    tags: ['Board Games', 'Tabletop'],
    about: 'Strategy classics, quick party games and snacks. New players welcome — we teach the rules. Come for one round, stay all night.' },
  { id: 'e5', title: 'Rooftop Networking Mixer', date: 'Jul 18', time: '17:30', location: 'Skydeck Terrace', spotsTotal: 80, spotsFilled: 51, organizer: 'People & Culture', sport: 'Social', difficulty: 'All Levels', image: eventNetworkingBg,
    tags: ['Business', 'Live Gigs'],
    about: 'Unwind with colleagues across teams over drinks and skyline views. A relaxed way to put faces to names and make new connections.' },
  { id: 'e6', title: 'Coffee & Connect', date: 'Jul 09', time: '10:00', location: 'Atrium Café', spotsTotal: 30, spotsFilled: 19, organizer: 'Anjali T.', sport: 'Social', difficulty: 'All Levels', image: indianColleaguesSocializing,
    tags: ['Business', 'Baking'],
    about: 'A casual mid-morning meetup for new joiners and anyone wanting to widen their circle. Coffee is on the house.' },
  { id: 'e7', title: 'Vinyl Listening Night', date: 'Jul 20', time: '19:30', location: 'The Lounge, 4F', spotsTotal: 40, spotsFilled: 27, organizer: 'Karan M.', sport: 'Music', difficulty: 'All Levels', image: musicCategoryImg,
    tags: ['Jazz', 'Indie', 'Electronic', 'Live Gigs'],
    about: 'Bring a record, share the story behind it, and let the room set the mood. Turntable and good speakers provided.' },
  { id: 'e8', title: 'Sunset Photo Walk', date: 'Jul 22', time: '17:00', location: 'Old City Gate', spotsTotal: 20, spotsFilled: 9, organizer: 'Priya Singh', sport: 'Photography', difficulty: 'All Levels', image: photographyCategoryImg,
    tags: ['Street', 'Landscape', 'Film', 'Digital'],
    about: 'A golden-hour stroll hunting light and stories through the old quarter. Any camera, any level — phones included.' },
];

export const COMMUNITIES = [
  { id: 'com1', name: 'Tennis', memberCount: 342, eventsPerMonth: 12, image: padelArenaCard, emoji: '\uD83C\uDFBE',
    tags: ['Tennis', 'Padel', 'Squash', 'Pickleball'],
    description: 'The home of racket sports at Acme. Weekly ladders, casual hits and monthly tournaments across every skill level.' },
  { id: 'com2', name: 'Tech Runners', memberCount: 890, eventsPerMonth: 8, image: activityCategoryImg, emoji: '\uD83C\uDFC3',
    tags: ['Running', 'Hiking', 'HIIT', 'Cycling'],
    description: 'From park loops to half marathons. A friendly crew that laces up together three mornings a week.' },
  { id: 'com3', name: 'Board Gamers', memberCount: 156, eventsPerMonth: 4, image: corporateSocializingBg, emoji: '\uD83C\uDFB2',
    tags: ['Board Games', 'Tabletop', 'Console'],
    description: 'Strategy nights, party games and the occasional all-day tournament. New players always welcome.' },
  { id: 'com4', name: 'Weekend Football', memberCount: 520, eventsPerMonth: 16, image: sportsGroupBg, emoji: '\u26BD',
    tags: ['Football', 'Basketball', 'Padel'],
    description: '5-a-side every weekend. Mixed ability sides, rolling subs and a proper post-match debrief.' },
];

export const CHAMPIONS = [
  { id: 'ch1', name: 'Rahul Sharma', sport: 'Tennis', dept: 'Engineering', company: 'Acme Corp', rank: 1, wins: 24, tournaments: 2, avatar: 'https://i.pravatar.cc/150?img=11' },
  { id: 'ch2', name: 'Vikram R.', sport: 'Badminton', dept: 'Sales', company: 'Acme Corp', rank: 2, wins: 18, tournaments: 1, avatar: 'https://i.pravatar.cc/150?img=12' },
  { id: 'ch3', name: 'Anita K.', sport: 'Squash', dept: 'Finance', company: 'Acme Corp', rank: 3, wins: 15, tournaments: 1, avatar: 'https://i.pravatar.cc/150?img=9' },
  { id: 'ch4', name: 'Suresh P.', sport: 'Table Tennis', dept: 'Operations', company: 'Acme Corp', rank: 1, wins: 30, tournaments: 3, avatar: 'https://i.pravatar.cc/150?img=15' },
];

export const SUGGESTED_COMMUNITIES = [
  { id: 'sc1', name: 'Yoga @ Pune', memberCount: 156, eventsPerMonth: 6, reason: 'Based on your Fitness interest', image: fitnessCategoryImg, emoji: '\uD83E\uDDD8',
    tags: ['Yoga', 'Pilates', 'Gym'],
    description: 'Slow flows and breathwork twice a week. A calm corner of the office wellness scene.' },
  { id: 'sc2', name: 'Chess Masters', memberCount: 89, eventsPerMonth: 4, reason: 'Based on your Gaming interest', image: gamingCategoryImg, emoji: '\u265F\uFE0F',
    tags: ['Board Games', 'Tabletop', 'PC Gaming', 'Esports'],
    description: 'Rapid ladders over lunch and a monthly rated tournament. All ratings welcome.' },
  { id: 'sc3', name: 'Photography Walks', memberCount: 230, eventsPerMonth: 3, reason: 'Based on your Photography interest', image: photographyCategoryImg, emoji: '\uD83D\uDCF7',
    tags: ['Street', 'Landscape', 'Portrait', 'Film', 'Digital'],
    description: 'Weekend city walks hunting light and stories. Any camera, any level.' },
  { id: 'sc4', name: 'Vinyl & Vibes', memberCount: 174, eventsPerMonth: 5, reason: 'Based on your Music interest', image: musicCategoryImg, emoji: '\uD83C\uDFB6',
    tags: ['Jazz', 'Classical', 'Electronic', 'Indie', 'Live Gigs'],
    description: 'Listening sessions, crate-digging trips and the odd jam. Bring headphones and an open ear.' },
  { id: 'sc5', name: 'Supper Club', memberCount: 312, eventsPerMonth: 4, reason: 'Based on your Cooking interest', image: cookingCategoryImg, emoji: '\uD83C\uDF73',
    tags: ['Baking', 'Italian', 'Asian', 'Vegan', 'Meal Prep'],
    description: 'Potlucks, cook-offs and recipe swaps. We eat well and share the leftovers.' },
  { id: 'sc6', name: 'Book Club', memberCount: 268, eventsPerMonth: 2, reason: 'Based on your Reading interest', image: readingCategoryImg, emoji: '\uD83D\uDCDA',
    tags: ['Fiction', 'Non-fiction', 'Sci-Fi', 'Fantasy', 'Business', 'Poetry'],
    description: 'One book a month, one long lunch to talk it over. Fiction, non-fiction and everything between.' },
];

export const FEED_POSTS_ORG = [
  { id: 'p1', author: { name: 'Priya Singh', company: 'Engineering' }, timestamp: '2h ago', content: 'Just won a thrilling match at MG Courts! \uD83C\uDFBE\uD83D\uDD25', likes: 34, comments: 8, shares: 3, avatar: 'https://i.pravatar.cc/150?img=9', image: tennisPostImg },
  { id: 'p2', author: { name: 'Karan M.', company: 'Design' }, timestamp: '5h ago', content: 'Anyone up for a quick 5k run tomorrow morning before standup?', likes: 12, comments: 4, shares: 0, avatar: 'https://i.pravatar.cc/150?img=11' },
];

export const FEED_POSTS_GLOBAL = [
  { id: 'p3', author: { name: 'Sneha', company: 'Infosys' }, timestamp: '1h ago', content: 'Our team just finished the 30-day fitness sprint! Feeling stronger. \uD83D\uDCAA', likes: 156, comments: 23, shares: 12, avatar: 'https://i.pravatar.cc/150?img=20', image: fitnessSprintImg },
  { id: 'p1_g', author: { name: 'Priya Singh', company: 'Acme Corp' }, timestamp: '2h ago', content: 'Just won a thrilling match at MG Courts! \uD83C\uDFBE\uD83D\uDD25', likes: 34, comments: 8, shares: 3, avatar: 'https://i.pravatar.cc/150?img=9', image: tennisPostImg },
  { id: 'p4', author: { name: 'Rahul', company: 'Wipro' }, timestamp: '1d ago', content: 'Organizing a massive corporate football tournament next month. DM for details!', likes: 89, comments: 45, shares: 10, avatar: 'https://i.pravatar.cc/150?img=33' },
];

export const CONVERSATIONS = [
  { id: 'm1', name: 'Rahul Sharma', dept: 'Engineering', preview: 'See you at the courts at 6:30!', time: '2m', unread: 2, avatar: 'https://i.pravatar.cc/150?img=11' },
  { id: 'm2', name: 'Tennis Community', dept: '342 members', preview: 'Priya: Great match today everyone \uD83C\uDFBE', time: '1h', unread: 5, avatar: padelArenaCard, group: true },
  { id: 'm3', name: 'Anjali T.', dept: 'Marketing', preview: 'Adding you to the run club list', time: '3h', unread: 0, avatar: 'https://i.pravatar.cc/150?img=16' },
  { id: 'm4', name: 'Weekend Football', dept: '520 members', preview: 'Karan: Need one more for Saturday', time: '1d', unread: 0, avatar: sportsGroupBg, group: true },
  { id: 'm5', name: 'Vikram R.', dept: 'Sales', preview: 'Rematch this week?', time: '2d', unread: 0, avatar: 'https://i.pravatar.cc/150?img=12' },
];

// Leaderboard data - peers ranked by social score (events joined + communities + challenges)
export const PEER_LEADERBOARD = [
  { rank: 1, name: 'Rahul Sharma', dept: 'Engineering', avatar: 'https://i.pravatar.cc/150?img=11', socialScore: 2840, eventsJoined: 12, communitiesJoined: 5, challengesEnrolled: 3 },
  { rank: 2, name: 'Anjali T.', dept: 'Marketing', avatar: 'https://i.pravatar.cc/150?img=16', socialScore: 2610, eventsJoined: 10, communitiesJoined: 6, challengesEnrolled: 2 },
  { rank: 3, name: 'Vikram R.', dept: 'Sales', avatar: 'https://i.pravatar.cc/150?img=12', socialScore: 2405, eventsJoined: 9, communitiesJoined: 4, challengesEnrolled: 3 },
  { rank: 4, name: 'Priya Singh', dept: 'Engineering', avatar: 'https://i.pravatar.cc/150?img=9', socialScore: 2180, eventsJoined: 8, communitiesJoined: 5, challengesEnrolled: 2 },
  { rank: 5, name: 'Karan M.', dept: 'Design', avatar: 'https://i.pravatar.cc/150?img=11', socialScore: 1950, eventsJoined: 7, communitiesJoined: 3, challengesEnrolled: 2 },
];

// Company leaderboard - companies ranked by average social score of members
export const COMPANY_LEADERBOARD = [
  { rank: 1, company: 'Acme Corp', emoji: '🏢', avgScore: 8240, memberCount: 542, totalMembers: 542 },
  { rank: 2, company: 'Infosys', emoji: '🌐', avgScore: 7650, memberCount: 438, totalMembers: 438 },
  { rank: 3, company: 'Wipro', emoji: '💼', avgScore: 7220, memberCount: 520, totalMembers: 520 },
  { rank: 4, company: 'TCS', emoji: '🏛️', avgScore: 6890, memberCount: 612, totalMembers: 612 },
  { rank: 5, company: 'HCL Tech', emoji: '🚀', avgScore: 6450, memberCount: 390, totalMembers: 390 },
];
