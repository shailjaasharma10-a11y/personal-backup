
import React, { useMemo, useEffect } from 'react';
import { 
  Stethoscope, Hospital, FileText, Timer, ChevronRight, Users, 
  CheckCircle2, MapPin, Upload, CreditCard, Phone, MessageSquare, 
  Mail, Download, Info, AlertTriangle, RefreshCcw, Wallet, HelpCircle,
  Search, ShieldCheck
} from 'lucide-react';
import { FamilyMember } from '../types';
import { MatchStatus } from './SearchBar';

interface SearchResultsProps {
  query: string;
  activeMember: FamilyMember;
  onMemberChange: (member: FamilyMember) => void;
  isSearching: boolean;
  onPredictionClick: (term: string) => void;
  setMatchStatus: (status: MatchStatus) => void;
}

type IntentType = 'TREATMENT' | 'SINGLE_ACTION' | 'CLAIM' | 'HOSPITAL' | 'HELP' | 'DOCUMENT' | 'BALANCE' | 'NONE';

interface DynamicCard {
  id: string;
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  color: string;
  primaryActionLabel?: string;
  isFeatured?: boolean;
  type: 'navigation' | 'action' | 'multi';
  actions?: { label: string; primary?: boolean }[];
}

const KNOWN_PREDICTIONS = [
  { term: 'knee surgery', icon: '🦵' },
  { term: 'knee replacement', icon: '🩺' },
  { term: 'knee pain treatment', icon: '🏥' },
  { term: 'diabetes care', icon: '💉' },
  { term: 'dialysis coverage', icon: '🔬' },
  { term: 'diagnosis records', icon: '📊' },
  { term: 'claim status', icon: '📄' },
  { term: 'claim history', icon: '📜' },
  { term: 'cashless claim', icon: '💳' },
  { term: 'network hospital', icon: '🏥' },
  { term: 'home care', icon: '🏠' },
  { term: 'hospitalization', icon: '🛏️' },
  { term: 'ecard download', icon: '💳' },
  { term: 'policy document', icon: '📄' },
  { term: 'tax certificate', icon: '📋' }
];

const TYPO_MAP: Record<string, string> = {
  'nee': 'knee',
  'diabetis': 'diabetes',
  'sergery': 'surgery',
  'hosptial': 'hospital',
  'claime': 'claim',
  'balence': 'balance'
};

export const SearchResults: React.FC<SearchResultsProps> = ({ 
  query, 
  activeMember, 
  onMemberChange, 
  isSearching,
  onPredictionClick,
  setMatchStatus
}) => {
  const normalizedQuery = query.toLowerCase().trim();

  const typoCorrection = useMemo(() => {
    const words = normalizedQuery.split(' ');
    const corrected = words.map(w => TYPO_MAP[w] || w).join(' ');
    return corrected !== normalizedQuery ? corrected : null;
  }, [normalizedQuery]);

  const effectiveQuery = typoCorrection || normalizedQuery;

  const intent = useMemo((): IntentType => {
    if (effectiveQuery.match(/ecard|card|download e-card|e card/i)) return 'SINGLE_ACTION';
    if (effectiveQuery.match(/balance|opd|money|limit/i)) return 'BALANCE';
    if (effectiveQuery.match(/claim|track|status|pending/i)) return 'CLAIM';
    if (effectiveQuery.match(/hospital|apollo|near|clinic|network/i)) return 'HOSPITAL';
    if (effectiveQuery.match(/help|support|contact|call|callback/i)) return 'HELP';
    if (effectiveQuery.match(/document|pdf|certificate|policy doc|tax/i)) return 'DOCUMENT';
    if (effectiveQuery.match(/knee|diabetes|surgery|fever|maternity|cancer|heart|treatment/i)) return 'TREATMENT';
    return 'NONE';
  }, [effectiveQuery]);

  const predictions = useMemo(() => {
    if (normalizedQuery.length < 2 || intent !== 'NONE') return [];
    return KNOWN_PREDICTIONS.filter(p => 
      p.term.startsWith(normalizedQuery) || 
      p.term.includes(` ${normalizedQuery}`)
    ).slice(0, 4);
  }, [normalizedQuery, intent]);

  useEffect(() => {
    if (intent !== 'NONE') setMatchStatus('match');
    else if (predictions.length > 0) setMatchStatus('partial');
    else if (normalizedQuery.length > 3) setMatchStatus('no-match');
    else setMatchStatus('idle');
  }, [intent, predictions, normalizedQuery, setMatchStatus]);

  const cards = useMemo((): DynamicCard[] => {
    switch (intent) {
      case 'SINGLE_ACTION':
        return [{
          id: 'ecard',
          icon: <CreditCard className="text-teal-500" size={32} />,
          title: 'Download Your E-Card',
          subtitle: `Instant digital card for ${activeMember === 'You' ? 'you' : activeMember}. No physical copy required at network hospitals.`,
          color: 'teal',
          primaryActionLabel: 'Download E-Card →',
          isFeatured: true,
          type: 'action'
        }];
      case 'BALANCE':
        return [{
          id: 'balance',
          icon: <Wallet className="text-teal-500" size={32} />,
          title: 'Check OPD & Wallet Balance',
          subtitle: 'Current available balance: ₹5,000. View transaction history and upcoming limits.',
          color: 'teal',
          primaryActionLabel: 'View Full Breakdown →',
          isFeatured: true,
          type: 'action'
        }];
      case 'TREATMENT':
        return [
          { id: 't1', icon: <Stethoscope className="text-teal-500" size={24} />, title: `Coverage for ${effectiveQuery}`, subtitle: "See what's covered under your policy", color: 'teal', type: 'navigation' },
          { id: 't2', icon: <Hospital className="text-blue-500" size={24} />, title: `Network hospitals for ${effectiveQuery}`, subtitle: "Find specialists and book appointments", color: 'blue', type: 'navigation' },
          { id: 't3', icon: <FileText className="text-purple-500" size={24} />, title: `Start ${effectiveQuery} claim`, subtitle: "File cashless or reimbursement claim", color: 'purple', type: 'navigation' },
          { id: 't4', icon: <Timer className="text-orange-500" size={24} />, title: "Waiting period & eligibility", subtitle: "Check if you can claim now", color: 'orange', type: 'navigation' },
        ];
      case 'CLAIM':
        const hasPending = activeMember === 'Father';
        const claimCards: DynamicCard[] = [];
        if (hasPending) {
          claimCards.push({ id: 'c1', icon: <AlertTriangle className="text-orange-500" size={24} />, title: "Your Active Claims", subtitle: "Father's knee surgery - Pending documents", color: 'orange', type: 'navigation' });
        }
        claimCards.push({ id: 'c2', icon: <FileText className="text-teal-500" size={24} />, title: "File New Claim", subtitle: "Start cashless or reimbursement", color: 'teal', type: 'navigation' });
        claimCards.push({ id: 'c3', icon: <Upload className="text-gray-500" size={24} />, title: "Upload Documents", subtitle: "Add missing docs to existing claims", color: 'gray', type: 'navigation' });
        return claimCards;
      case 'HOSPITAL':
        return [
          { id: 'h1', icon: <MapPin className="text-blue-500" size={24} />, title: "Network Hospitals Near You", subtitle: "15 hospitals found within 5km", color: 'blue', type: 'navigation' },
          { id: 'h2', icon: <Search className="text-gray-500" size={24} />, title: "Search Specific Hospital", subtitle: "Check if your hospital is in network", color: 'gray', type: 'navigation' },
          { id: 'h3', icon: <Stethoscope className="text-purple-500" size={24} />, title: "Find Specialists", subtitle: "Search by treatment type", color: 'purple', type: 'navigation' },
        ];
      case 'HELP':
        return [
          { 
            id: 'he1', 
            icon: <Phone className="text-teal-500" size={24} />, 
            title: "Talk to Support", 
            subtitle: "Get help immediately via call", 
            color: 'teal', 
            type: 'multi',
            actions: [{ label: 'Call Now', primary: true }, { label: 'Request Callback' }]
          },
          { id: 'he2', icon: <MessageSquare className="text-blue-500" size={24} />, title: "Common Questions", subtitle: "Browse FAQ and guides", color: 'blue', type: 'navigation' },
          { id: 'he3', icon: <Mail className="text-purple-500" size={24} />, title: "Email Support", subtitle: "Response within 24 hours", color: 'purple', type: 'navigation' },
        ];
      case 'DOCUMENT':
        return [
          { id: 'd1', icon: <FileText className="text-teal-500" size={24} />, title: "Policy Document", subtitle: "Download full policy details (PDF)", color: 'teal', type: 'action', primaryActionLabel: 'Download PDF →' },
          { id: 'd2', icon: <Download className="text-gray-500" size={24} />, title: "Other Documents", subtitle: "Tax certificates, etc.", color: 'gray', type: 'navigation' },
        ];
      default:
        return [];
    }
  }, [intent, effectiveQuery, activeMember]);

  const showFallback = intent === 'NONE' && predictions.length === 0 && query.length > 2;

  return (
    <div className={`bg-white rounded-[16px] shadow-2xl border border-gray-100 p-6 w-full animate-in zoom-in-95 duration-300 overflow-hidden ${isSearching ? 'opacity-50 pointer-events-none transition-opacity' : 'opacity-100'}`}>
      
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          {typoCorrection ? (
            <p className="text-[12px] satoshi-medium text-gray-500 mb-1">
              Showing results for <span className="satoshi-bold text-teal-600">'{effectiveQuery}'</span> instead of '{query}'
            </p>
          ) : (
            <p className="text-[11px] satoshi-bold text-gray-400 uppercase tracking-widest mb-1">
              {showFallback ? 'No direct matches found' : predictions.length > 0 ? 'Predictive match' : 'Action suggested'}
            </p>
          )}
          <h2 className="text-xl satoshi-bold text-gray-800">
            {showFallback ? `We couldn't find exact matches for '${query}'` : predictions.length > 0 ? 'Did you mean...' : 'What would you like to do?'}
          </h2>
          {showFallback && (
            <p className="text-sm text-gray-400 mt-1 satoshi-regular">Try searching in specific sections:</p>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <div className="flex bg-gray-50 p-1 rounded-full border border-gray-100">
            {(['You', 'Father', 'Mother'] as FamilyMember[]).map((member) => (
              <button
                key={member}
                onClick={() => onMemberChange(member)}
                className={`px-4 py-1.5 rounded-full text-sm satoshi-medium transition-all duration-200 ${
                  activeMember === member 
                  ? 'bg-teal-500 text-white shadow-sm' 
                  : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {member}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Predictive Chips */}
      {predictions.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-8 animate-in slide-in-from-top-2 duration-300">
          {predictions.map((p, idx) => (
            <button
              key={idx}
              onClick={() => onPredictionClick(p.term)}
              className="flex items-center gap-2 px-4 py-2.5 bg-[#F3F4F6] hover:bg-teal-500 hover:text-white rounded-xl text-sm satoshi-medium text-gray-600 transition-all duration-200 shadow-sm border border-transparent"
            >
              <span className="text-base">{p.icon}</span>
              <span>{p.term}</span>
            </button>
          ))}
        </div>
      )}

      {/* Cards Grid */}
      <div className={`mb-8 ${
        cards.length === 1 ? 'flex justify-center' : 
        cards.length === 2 ? 'grid grid-cols-1 sm:grid-cols-2 gap-4' :
        cards.length === 3 ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4' :
        'grid grid-cols-1 sm:grid-cols-2 gap-4'
      }`}>
        {cards.map((card) => (
          <ResultCard 
            key={card.id}
            {...card}
            fullWidth={cards.length === 1}
          />
        ))}

        {showFallback && (
          <div className="col-span-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-in fade-in duration-500">
            <FallbackCard 
              icon={<FileText size={24} />}
              title="Search in Claims"
              subtitle={`Look for '${query}' in history`}
              actionLabel="Search Claims →"
            />
            <FallbackCard 
              icon={<HelpCircle size={24} />}
              title="Search in FAQs"
              subtitle={`Browse help articles`}
              actionLabel="Browse FAQs →"
            />
            <FallbackCard 
              icon={<ShieldCheck size={24} />}
              title="Search in Coverage"
              subtitle={`Check policy limits`}
              actionLabel="Check Coverage →"
            />
            <FallbackCard 
              icon={<MessageSquare size={24} />}
              title="Ask Support"
              subtitle={`Talk to our team`}
              actionLabel="Contact Support →"
            />
          </div>
        )}
      </div>

      {!showFallback && intent !== 'NONE' && (
        <>
          <div className="space-y-1 mb-8">
            <p className="text-[11px] satoshi-bold text-gray-400 uppercase tracking-widest mb-3 pl-1">Related Actions</p>
            <ListItem 
              icon={<CheckCircle2 className="text-teal-500" size={18} />}
              mainText={`Check if ${intent === 'TREATMENT' ? query : 'this treatment'} is covered`}
              subText="View coverage details and limits"
            />
            <ListItem 
              icon={<Upload className="text-gray-400" size={18} />}
              mainText={`Upload documents for ${activeMember === 'You' ? 'your' : activeMember + "'s"} claim`}
              subText="Continue a pending claim"
            />
          </div>

          <div className="bg-gray-50 -mx-6 -mb-6 p-4 border-t border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                <Users size={16} />
              </div>
              <p className="text-sm text-gray-500 satoshi-regular">
                <span className="satoshi-bold text-gray-700">87%</span> of users who searched <span className="italic">'{query}'</span> checked waiting period next
              </p>
            </div>
            <div className="flex gap-4">
              <button className="text-[12px] satoshi-bold text-gray-400 hover:text-teal-600 transition-colors uppercase tracking-wider">Didn't find what you need?</button>
              <button className="text-[12px] satoshi-bold text-teal-600 hover:text-teal-700 transition-colors uppercase tracking-wider">Talk to Support</button>
            </div>
          </div>
        </>
      )}

      {showFallback && (
        <div className="mt-8 pt-6 border-t border-gray-100 flex flex-col sm:flex-row gap-4 justify-between items-center">
          <p className="text-sm text-gray-500 satoshi-medium">Or browse by category:</p>
          <div className="flex flex-wrap justify-center gap-2">
            {['Treatments', 'Claims', 'Hospitals', 'Documents', 'Help'].map(cat => (
              <button key={cat} className="px-3 py-1 bg-gray-50 border border-gray-200 rounded-lg text-xs satoshi-bold text-gray-600 hover:border-teal-500 transition-colors">{cat}</button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const FallbackCard: React.FC<{ icon: React.ReactNode; title: string; subtitle: string; actionLabel: string }> = ({ icon, title, subtitle, actionLabel }) => (
  <div className="p-5 rounded-xl border border-dashed border-gray-300 bg-white hover:border-teal-500 hover:bg-teal-50/10 transition-all duration-300 group cursor-pointer flex flex-col h-full">
    <div className="flex items-center gap-3 mb-3">
      <div className="p-2 bg-gray-50 rounded-lg group-hover:bg-white transition-colors opacity-70 group-hover:opacity-100">{icon}</div>
      <h3 className="satoshi-bold text-gray-700 group-hover:text-teal-700 text-[15px]">{title}</h3>
    </div>
    <p className="text-[13px] text-gray-500 satoshi-regular mb-4 flex-grow">{subtitle}</p>
    <div className="text-[12px] satoshi-bold text-gray-400 group-hover:text-teal-600 transition-colors mt-auto">{actionLabel}</div>
  </div>
);

interface ResultCardProps {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
  primaryActionLabel?: string;
  isFeatured?: boolean;
  fullWidth?: boolean;
  type: 'navigation' | 'action' | 'multi';
  actions?: { label: string; primary?: boolean }[];
}

const ResultCard: React.FC<ResultCardProps> = ({ 
  icon, title, subtitle, primaryActionLabel, isFeatured, fullWidth, type, actions 
}) => {
  const isNavigation = type === 'navigation';
  
  return (
    <div className={`flex flex-col text-left p-6 rounded-2xl border transition-all duration-300 group ${
      isFeatured 
      ? 'bg-white border-teal-500 ring-4 ring-teal-500/5 shadow-xl w-full max-w-[500px]' 
      : 'bg-white border-gray-100 hover:border-teal-500 hover:shadow-lg hover:-translate-y-1'
    } ${fullWidth && !isFeatured ? 'w-full' : ''} ${isNavigation ? 'cursor-pointer' : ''}`}>
      
      <div className="flex items-start justify-between mb-4">
        <div className={`w-14 h-14 flex-shrink-0 rounded-xl flex items-center justify-center transition-colors ${
          isFeatured ? 'bg-teal-50' : 'bg-gray-50 group-hover:bg-teal-50'
        }`}>
          {icon}
        </div>
        {isNavigation && (
          <ChevronRight className="text-gray-300 group-hover:text-teal-500 transition-colors" size={24} />
        )}
      </div>

      <div className="flex-grow mb-6">
        <h3 className={`text-lg satoshi-bold text-gray-900 mb-2 transition-colors ${
          isFeatured ? 'text-teal-900' : 'group-hover:text-teal-600'
        }`}>{title}</h3>
        <p className="text-gray-500 satoshi-regular leading-relaxed text-sm">{subtitle}</p>
      </div>
      
      {/* Dynamic Action Buttons */}
      {(primaryActionLabel || actions) && (
        <div className="mt-auto flex flex-wrap gap-2">
          {primaryActionLabel && (
            <button className="inline-flex items-center justify-center px-6 py-2.5 bg-teal-500 text-white rounded-xl satoshi-bold text-sm hover:bg-teal-600 transition-all shadow-sm">
              {primaryActionLabel}
            </button>
          )}
          {actions?.map((act, i) => (
            <button key={i} className={`px-4 py-2 rounded-xl text-sm satoshi-bold transition-all ${
              act.primary 
              ? 'bg-teal-500 text-white hover:bg-teal-600' 
              : 'bg-gray-50 text-gray-600 hover:bg-gray-100'
            }`}>
              {act.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ListItem: React.FC<{ icon: React.ReactNode; mainText: string; subText: string }> = ({ icon, mainText, subText }) => (
  <button className="w-full flex items-center gap-4 p-4 rounded-xl hover:bg-teal-50 transition-all group">
    <div className="flex-shrink-0 p-2 bg-gray-50 rounded-lg group-hover:bg-white transition-colors">{icon}</div>
    <div className="flex-grow text-left">
      <span className="satoshi-bold text-gray-800 text-[15px] group-hover:text-teal-700 transition-colors">{mainText}</span>
      <span className="text-gray-400 mx-2 text-xs">•</span>
      <span className="satoshi-regular text-gray-500 text-[13px]">{subText}</span>
    </div>
    <ChevronRight className="text-gray-300 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" size={16} />
  </button>
);
