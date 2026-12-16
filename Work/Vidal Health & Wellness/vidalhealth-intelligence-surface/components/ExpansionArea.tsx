import React, { useState, useEffect } from 'react';
import { AppointmentIntent, Doctor } from '../types';
import { Icons } from '../constants';

interface DecisionCanvasProps {
  intent: AppointmentIntent;
  onConfirm: (finalIntent: AppointmentIntent) => void;
  onReset: () => void;
}

const MOCK_DOCS: Doctor[] = [
  {
    id: 'p1',
    name: 'Dr. Sameer Patil',
    specialty: 'Orthopaedic Surgeon',
    experience: 14,
    fee: 0,
    coveredCost: 1500,
    badge: 'Best Match',
    earliestSlot: '5:30 PM Tomorrow',
    distance: '2.4 km',
    bio: 'Lead specialist in regenerative orthopaedics. Platinum network verified for advanced care.',
    tags: ['Knee', 'Joint', 'Verified'],
    avatar: '',
    rating: '4.9',
    matchScore: 98,
    images: []
  },
  {
    id: 'p2',
    name: 'Dr. Ananya Sharma',
    specialty: 'Orthopaedic Specialist',
    experience: 11,
    fee: 0,
    coveredCost: 1200,
    badge: 'Fastest Available',
    earliestSlot: '9:00 AM Today',
    distance: '3.8 km',
    bio: 'Focuses on non-invasive recovery and sports medicine integration.',
    tags: ['Sports', 'Therapy'],
    avatar: '',
    rating: '4.7',
    matchScore: 92,
    images: []
  },
  {
    id: 'p3',
    name: 'Dr. Rahul Mehta',
    specialty: 'Orthopaedic Specialist',
    experience: 18,
    fee: 0,
    coveredCost: 2000,
    badge: 'Senior Expert',
    earliestSlot: '11:00 AM Tomorrow',
    distance: '5.2 km',
    bio: 'Senior consultant with 18+ years in complex spinal surgeries and bone trauma.',
    tags: ['Spine', 'Trauma'],
    avatar: '',
    rating: '4.9',
    matchScore: 95,
    images: []
  },
  {
    id: 'p4',
    name: 'Dr. Kavita Rao',
    specialty: 'Orthopaedic Specialist',
    experience: 8,
    fee: 0,
    coveredCost: 1000,
    badge: 'Best Match',
    earliestSlot: '2:00 PM Today',
    distance: '1.2 km',
    bio: 'Expert in pediatric orthopaedics and early intervention care.',
    tags: ['Pediatric', 'Joints'],
    avatar: '',
    rating: '4.6',
    matchScore: 89,
    images: []
  }
];

const DecisionCanvas: React.FC<DecisionCanvasProps> = ({ intent, onConfirm, onReset }) => {
  const [view, setView] = useState<'focus' | 'alternates'>('focus');
  const [selectedDoc, setSelectedDoc] = useState<Doctor>(MOCK_DOCS[0]);
  const [urgency, setUrgency] = useState<'sooner' | 'later' | null>(null);
  const [severityConfirmed, setSeverityConfirmed] = useState(false);

  useEffect(() => {
    setSelectedDoc(MOCK_DOCS[0]);
    setView('focus');
  }, [intent.specialty, intent.date, intent.member]);

  const getTimeValue = (slot: string) => {
    const isToday = slot.toLowerCase().includes('today');
    const isTomorrow = slot.toLowerCase().includes('tomorrow');
    const timePart = slot.split(' ')[0] + ' ' + slot.split(' ')[1];
    const [time, period] = timePart.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (!minutes) minutes = 0;
    if (period === 'PM' && hours !== 12) hours += 12;
    if (period === 'AM' && hours === 12) hours = 0;
    let totalMinutes = hours * 60 + minutes;
    if (isTomorrow) totalMinutes += 24 * 60;
    return totalMinutes;
  };

  const getRankedDocs = () => {
    const docs = [...MOCK_DOCS];
    if (urgency === 'sooner') {
      return docs.sort((a, b) => getTimeValue(a.earliestSlot) - getTimeValue(b.earliestSlot));
    } else if (urgency === 'later') {
      return docs.sort((a, b) => (b.experience || 0) - (a.experience || 0));
    }
    return docs;
  };

  const rankedDocs = getRankedDocs();
  const currentBestMatch = rankedDocs[0];

  useEffect(() => {
    if (view === 'focus') {
      setSelectedDoc(currentBestMatch);
    }
  }, [urgency, view, currentBestMatch]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (view === 'alternates') setView('focus');
        else if (!intent.isConfirmed) onReset();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [view, intent.isConfirmed, onReset]);

  const renderSymptomClarification = () => {
    return (
      <div className="w-full flex flex-col items-center animate-reveal pt-4 max-w-5xl mx-auto px-6">
        <div className="flex flex-col items-center mb-10 space-y-4">
          <h2 className="text-4xl font-bold tracking-tight text-slate-900 text-center">
            Managing your <span className="text-indigo-600 italic">{intent.detectedSymptom || 'symptoms'}</span>
          </h2>
          <div className="w-12 h-[1px] bg-slate-200" />
        </div>

        <div className={`w-full flex flex-col items-center transition-all duration-700 ${view === 'alternates' ? 'opacity-0 scale-95 pointer-events-none' : 'opacity-100'}`}>
          <div className="flex flex-col items-center w-full">

            <div className="flex flex-col items-center gap-8 mb-16 w-full max-w-2xl">
              <span className="mono text-[9px] font-bold text-slate-400 uppercase tracking-widest text-center">Schedule preference</span>
              <div className="grid grid-cols-2 gap-4 w-full">
                <button
                  onClick={() => { setUrgency('sooner'); setSeverityConfirmed(true); }}
                  className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group ${urgency === 'sooner' ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl scale-105' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'}`}
                >
                  <Icons.At className={`w-6 h-6 ${urgency === 'sooner' ? 'text-white' : 'text-indigo-500'}`} />
                  <span className="text-[13px] font-bold tracking-tight">As soon as possible</span>
                  <span className={`text-[10px] ${urgency === 'sooner' ? 'text-indigo-100' : 'text-slate-400'}`}>Immediate resolution</span>
                </button>
                <button
                  onClick={() => { setUrgency('later'); setSeverityConfirmed(true); }}
                  className={`p-6 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 group ${urgency === 'later' ? 'bg-indigo-600 border-indigo-600 text-white shadow-xl scale-105' : 'bg-white border-slate-100 text-slate-600 hover:border-indigo-200'}`}
                >
                  <Icons.Calendar className={`w-6 h-6 ${urgency === 'later' ? 'text-white' : 'text-indigo-500'}`} />
                  <span className="text-[13px] font-bold tracking-tight">Later this week</span>
                  <span className={`text-[10px] ${urgency === 'later' ? 'text-indigo-100' : 'text-slate-400'}`}>Expert matched care</span>
                </button>
              </div>
            </div>

            <div className={`w-full flex flex-col items-center transition-all duration-1000 ${urgency ? 'opacity-100 translate-y-0 blur-0' : 'opacity-30 blur-xl pointer-events-none translate-y-12 h-20 overflow-hidden'}`}>
              <div className={`flex flex-col items-center w-full transition-all duration-500 delay-100`}>
                <div className="mb-4 px-3 py-1 bg-indigo-50 border border-indigo-100 rounded-full flex items-center gap-2 animate-bounce-subtle">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-600" />
                  <span className="mono text-[8px] font-bold uppercase tracking-widest text-indigo-700">Best Match for you</span>
                </div>
                <h2 className="text-5xl font-bold tracking-tight leading-tight text-slate-900 mb-6 text-center">
                  {selectedDoc.name}
                </h2>
              </div>

              <p className="text-xl text-slate-400 font-medium leading-relaxed max-w-2xl text-center mb-12">
                {selectedDoc.bio} <br />
                <span className="text-slate-900">Expert network verified for <span className="underline decoration-indigo-200 underline-offset-4">{intent.specialty || 'General Practice'}</span>.</span>
              </p>

              <div className="w-full flex items-center justify-center gap-16 py-10 border-y border-slate-50 mb-16">
                <div className="flex flex-col items-center">
                  <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Network coverage</span>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl font-bold text-indigo-600 tracking-tight">Full Care</span>
                    <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                  </div>
                </div>
                <div className="w-[1px] h-10 bg-slate-100" />
                <div className="flex flex-col items-center">
                  <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Distance</span>
                  <span className="text-2xl font-bold text-slate-800 tracking-tight">{selectedDoc.distance}</span>
                </div>
                <div className="w-[1px] h-10 bg-slate-100" />
                <div className="flex flex-col items-center">
                  <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Availability</span>
                  <span className="text-2xl font-bold text-slate-800 tracking-tight">{selectedDoc.earliestSlot.split(' ')[0]}</span>
                </div>
              </div>

              <div className="flex flex-col items-center gap-8 animate-reveal">
                <div className={`h-6 transition-all duration-500 ${severityConfirmed ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-2'}`}>
                  <p className="text-[11px] font-medium text-slate-400 italic">
                    {urgency === 'sooner'
                      ? "Prioritizing immediate availability for symptom resolution."
                      : "Symptoms managed, optimizing for clinical expertise."}
                  </p>
                </div>

                <button
                  onClick={() => onConfirm({ ...intent, doctor: selectedDoc.name, time: selectedDoc.earliestSlot, needsClarification: false })}
                  className="px-24 py-5 sarvam-btn text-white rounded-full text-[14px] font-bold tracking-[0.4em] uppercase transition-all shadow-lg active:scale-[0.98]"
                >
                  Confirm Care Path
                </button>

                <button
                  onClick={() => setView('alternates')}
                  className="text-[12px] font-bold text-slate-300 hover:text-indigo-400 flex items-center gap-3 group transition-colors uppercase tracking-widest"
                >
                  Explore Alternatives
                  <Icons.ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const renderEmergency = () => (
    <div className="w-full flex flex-col items-center animate-reveal pt-6">
      <div className="mb-6 px-4 py-1.5 bg-red-50 border border-red-100 rounded-full flex items-center gap-2.5 shadow-sm animate-pulse">
        <div className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
        <span className="mono text-[9px] font-bold uppercase tracking-widest text-red-700">Medical Emergency Detected</span>
      </div>
      <h2 className="text-5xl font-bold tracking-tight leading-tight text-slate-900 mb-6 text-center">
        Immediate Assistance
      </h2>
      <p className="text-xl text-slate-500 font-medium mb-12 text-center max-w-xl leading-relaxed">
        Based on your symptoms, we recommend immediate attention. An ambulance can be dispatched to your location.
      </p>

      <div className="flex gap-6">
        <button className="px-12 py-5 bg-red-600 text-white rounded-full text-[14px] font-bold tracking-[0.2em] uppercase shadow-xl hover:bg-red-700 transition-all hover:scale-105 flex items-center gap-3">
          <Icons.Phone className="w-5 h-5" />
          Call Ambulance
        </button>
        <button onClick={onReset} className="px-8 py-5 bg-slate-50 text-slate-500 rounded-full text-[12px] font-bold tracking-[0.2em] uppercase hover:bg-slate-100 transition-all">
          Dismiss
        </button>
      </div>
    </div>
  );

  const renderGuidance = () => (
    <div className="w-full flex flex-col items-center animate-reveal pt-10">
      <div className="w-16 h-16 bg-indigo-50 rounded-2xl flex items-center justify-center mb-8">
        <Icons.Info className="w-8 h-8 text-indigo-600" />
      </div>
      <h2 className="text-4xl font-bold tracking-tight text-slate-900 mb-4 text-center">
        Care Guidance
      </h2>
      <div className="bg-white p-8 rounded-[32px] border border-slate-100 shadow-xl max-w-2xl w-full flex flex-col gap-4">
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-2">Recommended Specialist</h4>
          <p className="text-slate-500 text-sm">Based on your query, a <strong>General Physician</strong> is the best starting point for triage.</p>
        </div>
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
          <h4 className="font-bold text-slate-800 mb-2">Next Steps</h4>
          <ul className="list-disc list-inside text-slate-500 text-sm space-y-1">
            <li>Monitor symptoms for 24 hours</li>
            <li>Hydrate and rest</li>
            <li>Book a consultation if persistence occurs</li>
          </ul>
        </div>
        <button
          onClick={() => onConfirm({ ...intent, specialty: 'General Practice', doctor: 'Dr. Sarah Jen' })}
          className="w-full py-4 bg-indigo-600 text-white rounded-xl font-bold uppercase tracking-widest text-xs mt-2 hover:bg-indigo-700 transition-all"
        >
          Find General Physicians
        </button>
      </div>
    </div>
  );

  const renderConflict = () => (
    <div className="w-full flex flex-col items-center animate-reveal pt-6">
      <div className="mb-6 px-4 py-1.5 bg-amber-50 border border-amber-100 rounded-full flex items-center gap-2.5 animate-reveal animate-stagger-1">
        <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
        <span className="mono text-[9px] font-bold uppercase tracking-widest text-amber-800">Slot Unavailable</span>
      </div>
      <h2 className="text-4xl font-bold tracking-tight leading-tight text-slate-900 mb-3 text-center animate-reveal animate-stagger-2">
        {selectedDoc.name} unavailable at <span className="text-amber-600">{intent.requestedTime}</span>
      </h2>
      <p className="text-lg text-slate-500 font-medium mb-10 text-center max-w-lg leading-relaxed animate-reveal animate-stagger-3">
        Here are the next available slots with {selectedDoc.name} for <span className="text-slate-900 font-semibold">{intent.member}</span>
      </p>

      <div className="grid grid-cols-3 gap-4 mb-8 w-full max-w-2xl animate-reveal animate-stagger-4">
        {[
          { time: '8:00 AM', label: 'Tomorrow', badge: 'Earliest' },
          { time: '2:30 PM', label: 'Tomorrow', badge: null },
          { time: '5:30 PM', label: 'Tomorrow', badge: null }
        ].map((slot, i) => (
          <button
            key={i}
            onClick={() => onConfirm({ ...intent, doctor: selectedDoc.name, time: slot.time })}
            className="relative p-6 bg-white border border-slate-100 rounded-2xl hover:border-indigo-400 hover:shadow-lg transition-all text-center group flex flex-col items-center"
          >
            {slot.badge && (
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-2 py-0.5 bg-indigo-600 text-white text-[8px] font-bold uppercase tracking-wider rounded-full">
                {slot.badge}
              </span>
            )}
            <span className="text-2xl font-bold text-slate-800 mb-1">{slot.time}</span>
            <span className="mono text-[9px] font-bold text-slate-400 uppercase tracking-widest">{slot.label}</span>
          </button>
        ))}
      </div>

      <button onClick={() => setView('alternates')} className="text-[11px] font-bold text-slate-400 hover:text-indigo-500 flex items-center gap-2 transition-all uppercase tracking-widest animate-reveal">
        View Other Doctors
        <Icons.ArrowRight className="w-3 h-3" />
      </button>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col items-center justify-start pt-32 px-6 pb-10 relative overflow-hidden">
      <div className="w-full max-w-5xl flex flex-col items-center relative">

        {!intent.isConfirmed ? (
          <div className={`w-full transition-all duration-700 flex flex-col items-center ${view === 'alternates' ? 'opacity-0 scale-95 translate-y-12 pointer-events-none' : 'opacity-100'}`}>

            {intent.intentType === 'symptom' && intent.needsClarification ? renderSymptomClarification() :
              intent.intentType === 'emergency' ? renderEmergency() :
                intent.intentType === 'guidance' ? renderGuidance() :
                  intent.intentType === 'ambiguous' ? (
                    <div className="w-full flex flex-col items-center animate-reveal pt-10">
                      <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mb-8">
                        <Icons.Info className="w-8 h-8 text-amber-600" />
                      </div>
                      <h2 className="text-4xl font-bold tracking-tight text-slate-900 mb-4 text-center">
                        Help us understand
                      </h2>
                      <p className="text-lg text-slate-500 font-medium mb-8 text-center max-w-xl">
                        We need a bit more information to find the right care for you.
                      </p>
                      <div className="grid grid-cols-2 gap-4 w-full max-w-2xl">
                        {['General Practice', 'Cardiology', 'Dental', 'Orthopaedic'].map(spec => (
                          <button
                            key={spec}
                            onClick={() => onConfirm({ ...intent, specialty: spec })}
                            className="p-6 bg-white border border-slate-100 rounded-2xl hover:border-indigo-400 hover:shadow-lg transition-all text-center"
                          >
                            <span className="text-lg font-bold text-slate-800">{spec}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  ) :
                    intent.isConflict ? renderConflict() : (
                      <div className="flex flex-col items-center w-full">

                        <h2 className="text-5xl font-bold tracking-tight leading-tight text-slate-900 mb-6 text-center animate-reveal animate-stagger-2">
                          {selectedDoc.name}
                        </h2>

                        <p className="text-xl text-slate-400 font-medium leading-relaxed max-w-2xl text-center mb-12 animate-reveal animate-stagger-3">
                          {selectedDoc.bio} <br />
                          <span className="text-slate-900">Verified for <span className="underline decoration-indigo-200 underline-offset-4">{intent.specialty || 'General Practice'}</span>.</span>
                        </p>

                        <div className="w-full flex items-center justify-center gap-16 py-10 border-y border-slate-50 mb-16 animate-reveal animate-stagger-4">
                          <div className="flex flex-col items-center">
                            <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Network Coverage</span>
                            <div className="flex items-center gap-3">
                              <span className="text-2xl font-bold text-indigo-600 tracking-tight">Full Care</span>
                              <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-sm" />
                            </div>
                          </div>
                          <div className="w-[1px] h-10 bg-slate-100" />
                          <div className="flex flex-col items-center">
                            <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Distance</span>
                            <span className="text-2xl font-bold text-slate-800 tracking-tight">{selectedDoc.distance}</span>
                          </div>
                          <div className="w-[1px] h-10 bg-slate-100" />
                          <div className="flex flex-col items-center">
                            <span className="mono text-[9px] font-bold text-slate-300 uppercase tracking-widest mb-4">Availability</span>
                            <span className="text-2xl font-bold text-slate-800 tracking-tight">{selectedDoc.earliestSlot.split(' ')[0]}</span>
                          </div>
                        </div>

                        <div className="flex flex-col items-center gap-8 animate-reveal" style={{ animationDelay: '0.4s' }}>
                          <button
                            onClick={() => onConfirm({ ...intent, doctor: selectedDoc.name, time: selectedDoc.earliestSlot })}
                            className="px-20 py-5 sarvam-btn text-white rounded-full text-[14px] font-bold tracking-[0.4em] uppercase transition-all shadow-lg active:scale-[0.98]"
                          >
                            Confirm Care Path
                          </button>

                          <button
                            onClick={() => setView('alternates')}
                            className="text-[12px] font-bold text-slate-300 hover:text-indigo-400 flex items-center gap-3 group transition-colors uppercase tracking-widest"
                          >
                            Explore Alternatives
                            <Icons.ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                          </button>
                        </div>
                      </div>
                    )}
          </div>
        ) : (
          <div className="w-full flex flex-col items-center animate-reveal pt-6">
            <div className="flex flex-col items-center text-center mb-12">
              <div className="w-14 h-14 rounded-full bg-emerald-600 flex items-center justify-center mb-8 shadow-lg shadow-emerald-100 animate-reveal animate-stagger-1">
                <Icons.Book className="w-6 h-6 text-white" />
              </div>
              <h2 className="text-5xl font-bold tracking-tight mb-3 text-slate-900 animate-reveal animate-stagger-2">
                Booking Secured.
              </h2>
              <p className="text-slate-400 text-xl font-medium leading-snug animate-reveal animate-stagger-3">
                Care window confirmed for <span className="text-slate-900">{intent.member}</span>.
              </p>
            </div>

            <div className="flex flex-col items-center w-full mb-20 animate-reveal animate-stagger-4">
              <div className="flex items-center gap-4 mb-6 opacity-30">
                <div className="h-[1px] w-12 bg-slate-300" />
                <span className="mono text-[10px] font-bold text-slate-500 uppercase tracking-widest">Access Identity</span>
                <div className="h-[1px] w-12 bg-slate-300" />
              </div>
              <div className="relative group">
                <span className="text-8xl font-bold text-slate-900 mono tracking-tight leading-none">
                  VH-<span className="text-indigo-600">{Math.floor(1000 + Math.random() * 9000)}</span>
                </span>
              </div>
            </div>

            <div className="w-full max-w-4xl grid grid-cols-3 gap-12 border-t border-slate-50 pt-16 mb-20 animate-reveal">
              <div className="text-left">
                <span className="block mono text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-4">Specialist</span>
                <span className="text-2xl font-bold text-slate-800 leading-none">{intent.doctor}</span>
              </div>
              <div className="text-left border-l border-slate-50 pl-12">
                <span className="block mono text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-4">Schedule</span>
                <span className="text-2xl font-bold text-slate-800 leading-none">{intent.time}</span>
              </div>
              <div className="text-left border-l border-slate-50 pl-12">
                <span className="block mono text-[10px] font-bold text-slate-300 uppercase tracking-widest mb-4">Coverage Member</span>
                <span className="text-2xl font-bold text-slate-800 leading-none">{intent.member}</span>
              </div>
            </div>

            <div className="flex items-center gap-12 animate-reveal">
              <button
                onClick={() => onConfirm({ ...intent, isConfirmed: false })}
                className="text-[12px] font-bold text-slate-300 hover:text-indigo-400 transition-all uppercase tracking-widest flex items-center gap-3 group"
              >
                <Icons.Pencil className="w-4 h-4" />
                Modify
              </button>
              <div className="w-[1px] h-6 bg-slate-100" />
              <button
                onClick={onReset}
                className="text-[12px] font-bold text-slate-300 hover:text-red-400 transition-all uppercase tracking-widest flex items-center gap-3"
              >
                <Icons.X className="w-4 h-4" />
                Release
              </button>
            </div>
          </div>
        )}

        {/* ALTERNATES OVERLAY */}
        <div className={`absolute inset-0 z-20 flex items-center justify-center transition-all duration-700 ${view === 'alternates' ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-12 scale-95 pointer-events-none'}`}>
          <div className="w-full max-w-4xl surface-glass p-6 rounded-[32px] border border-white/20 shadow-2xl flex flex-col gap-4 backdrop-blur-3xl mx-6 max-h-[90vh] overflow-hidden">
            <div className="flex justify-between items-center px-2">
              <div>
                <span className="mono text-[9px] font-bold uppercase tracking-[0.3em] text-[var(--sarvam-secondary)] mb-1 block">Matched Care Nodes</span>
                <h3 className="text-2xl font-bold tracking-tight text-slate-900">Network Providers</h3>
              </div>
              <button
                onClick={() => setView('focus')}
                className="w-10 h-10 bg-white/40 border border-white/40 rounded-full flex items-center justify-center hover:bg-white/60 transition-all shadow-sm backdrop-blur-md group"
              >
                <Icons.X className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4 overflow-y-auto pr-1">
              {MOCK_DOCS.map(doc => (
                <div
                  key={doc.id}
                  onClick={() => { setSelectedDoc(doc); setView('focus'); }}
                  className="p-5 bg-white/50 backdrop-blur-xl border border-white/60 rounded-[24px] hover:border-[var(--sarvam-primary)]/30 hover:shadow-2xl hover:shadow-indigo-500/10 transition-all group cursor-pointer flex flex-col justify-between h-[180px]"
                >
                  <div>
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="text-lg font-bold text-slate-800 tracking-tight">{doc.name}</h4>
                      <span className="px-2.5 py-0.5 bg-[var(--sarvam-primary)]/10 text-[var(--sarvam-primary)] text-[8px] font-bold uppercase tracking-widest rounded-full border border-[var(--sarvam-primary)]/10">
                        {doc.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 font-medium leading-relaxed line-clamp-2">{doc.bio}</p>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-white/40">
                    <div className="flex gap-6">
                      <div className="flex flex-col">
                        <span className="mono text-[8px] font-bold text-slate-300 uppercase mb-0.5 tracking-widest">Opening</span>
                        <span className="text-base font-bold text-slate-800">{doc.earliestSlot.split(' ')[0]}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className="mono text-[8px] font-bold text-slate-300 uppercase mb-0.5 tracking-widest">Dist</span>
                        <span className="text-base font-bold text-slate-800">{doc.distance}</span>
                      </div>
                    </div>
                    <div className="w-8 h-8 bg-slate-900 flex items-center justify-center text-white rounded-full transition-all transform group-hover:scale-110 shadow-lg group-hover:bg-[var(--sarvam-primary)]">
                      <Icons.ArrowRight className="w-4 h-4" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionCanvas;
