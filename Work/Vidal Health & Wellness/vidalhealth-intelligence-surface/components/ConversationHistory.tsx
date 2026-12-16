import React, { useState } from 'react';
import { Icons } from '../constants';
import { ConversationThread, ConversationHistoryProps } from '../types';

const MOCK_THREADS: ConversationThread[] = [
    {
        id: '1',
        type: 'appointment',
        title: 'Dr. Sameer Patil - Orthopaedic',
        lastMessage: 'Booking confirmed for tomorrow 8:00 AM',
        timestamp: Date.now() - 3600000,
        isResumable: false
    },
    {
        id: '2',
        type: 'appointment',
        title: 'Dentist search',
        lastMessage: 'Found 3 available dentists near you',
        timestamp: Date.now() - 7200000,
        isResumable: true
    },
    {
        id: '3',
        type: 'claim',
        title: 'Cataract surgery claim',
        lastMessage: 'Claim #12345 approved',
        timestamp: Date.now() - 86400000,
        isResumable: false
    }
];

const ConversationHistory: React.FC<ConversationHistoryProps> = ({ onResume, onClear }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [threads, setThreads] = useState<ConversationThread[]>(MOCK_THREADS);

    const groupedThreads = threads.reduce((acc, thread) => {
        if (!acc[thread.type]) acc[thread.type] = [];
        acc[thread.type].push(thread);
        return acc;
    }, {} as Record<string, ConversationThread[]>);

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'appointment': return '🏥';
            case 'claim': return '📋';
            case 'policy': return '🛡️';
            default: return '💬';
        }
    };

    const getTypeLabel = (type: string) => {
        return type.charAt(0).toUpperCase() + type.slice(1) + 's';
    };

    const formatTime = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const hours = Math.floor(diff / 3600000);
        const days = Math.floor(diff / 86400000);

        if (hours < 1) return 'Just now';
        if (hours < 24) return `${hours}h ago`;
        return `${days}d ago`;
    };

    return (
        <>
            {/* History Toggle Button */}
            <button
                onClick={() => setIsOpen(!isOpen)}
                className="fixed top-6 right-6 w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center hover:bg-slate-50 transition-all shadow-sm z-50"
                title="Conversation History"
            >
                <Icons.History />
            </button>

            {/* History Sidebar */}
            <div className={`fixed top-0 right-0 h-screen w-80 bg-white border-l border-slate-100 shadow-2xl z-40 transition-transform duration-300 ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                <div className="flex flex-col h-full">
                    {/* Header */}
                    <div className="p-6 border-b border-slate-100">
                        <div className="flex items-center justify-between mb-2">
                            <h3 className="text-lg font-bold text-slate-900">History</h3>
                            <button onClick={() => setIsOpen(false)} className="w-8 h-8 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all">
                                <Icons.X />
                            </button>
                        </div>
                        <p className="text-xs text-slate-500">Resume previous conversations</p>
                    </div>

                    {/* Threads List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-6">
                        {(Object.entries(groupedThreads) as [string, ConversationThread[]][]).map(([type, typeThreads]) => (
                            <div key={type}>
                                <div className="flex items-center gap-2 mb-3 px-2">
                                    <span className="text-lg">{getTypeIcon(type)}</span>
                                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">{getTypeLabel(type)}</h4>
                                </div>
                                <div className="space-y-2">
                                    {typeThreads.map(thread => (
                                        <button
                                            key={thread.id}
                                            onClick={() => thread.isResumable && onResume(thread)}
                                            className={`w-full p-3 rounded-xl border transition-all text-left ${thread.isResumable
                                                ? 'border-slate-200 hover:border-indigo-300 hover:bg-indigo-50/50 cursor-pointer'
                                                : 'border-slate-100 bg-slate-50/50 cursor-default opacity-60'
                                                }`}
                                        >
                                            <div className="flex items-start justify-between mb-1">
                                                <span className="text-sm font-semibold text-slate-800 line-clamp-1">{thread.title}</span>
                                                {thread.isResumable && (
                                                    <div className="w-2 h-2 rounded-full bg-indigo-500 flex-shrink-0 mt-1" />
                                                )}
                                            </div>
                                            <p className="text-xs text-slate-500 line-clamp-2 mb-2">{thread.lastMessage}</p>
                                            <span className="text-[10px] text-slate-400 mono">{formatTime(thread.timestamp)}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Footer */}
                    <div className="p-4 border-t border-slate-100">
                        <button
                            onClick={onClear}
                            className="w-full py-2 text-xs font-bold text-slate-400 hover:text-red-500 transition-all uppercase tracking-wider"
                        >
                            Clear History
                        </button>
                    </div>
                </div>
            </div>

            {/* Overlay */}
            {isOpen && (
                <div
                    onClick={() => setIsOpen(false)}
                    className="fixed inset-0 bg-black/10 z-30 backdrop-blur-sm"
                />
            )}
        </>
    );
};

export default ConversationHistory;
