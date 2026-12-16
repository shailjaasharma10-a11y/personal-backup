import React from 'react';
import { DocumentItem, DocumentStatus } from '../types';
import { FileText, Tag, BarChart3, ListChecks, BrainCircuit, AlertTriangle, Clock, Calendar } from 'lucide-react';

interface DocumentViewerProps {
  document?: DocumentItem;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({ document }) => {
  if (!document) {
    return (
      <div className="glass-panel h-full min-h-[600px] rounded-2xl flex flex-col items-center justify-center text-slate-400 p-8 text-center animate-fade-in">
        <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
          <FileText className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-xl font-medium text-slate-700 mb-2">No Document Selected</h3>
        <p className="max-w-md mx-auto text-slate-500">
          Select a document from the list or upload a new one to view AI insights.
        </p>
      </div>
    );
  }

  if (document.status === DocumentStatus.PROCESSING) {
    return (
      <div className="glass-panel h-full min-h-[600px] rounded-2xl flex flex-col items-center justify-center p-8 text-center relative overflow-hidden">
        {/* Animated Background Scan Line */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-indigo-50/30 to-transparent animate-slide-up duration-[2000ms] opacity-50"></div>
        
        <div className="relative z-10">
          <div className="relative w-24 h-24 mb-8 mx-auto">
            <div className="absolute inset-0 border-4 border-indigo-100 rounded-full"></div>
            <div className="absolute inset-0 border-4 border-indigo-500 rounded-full border-t-transparent animate-spin"></div>
            <BrainCircuit className="absolute inset-0 m-auto w-10 h-10 text-indigo-500 animate-pulse" />
          </div>
          <h3 className="text-2xl font-bold text-slate-800 mb-2 tracking-tight">Processing Document</h3>
          <p className="text-slate-500 max-w-sm mx-auto animate-pulse">
            Gemini is reading "{document.name}", identifying entities, and summarizing content...
          </p>
        </div>
      </div>
    );
  }

  if (document.status === DocumentStatus.ERROR) {
    return (
      <div className="glass-panel h-full min-h-[600px] rounded-2xl flex flex-col items-center justify-center p-8">
        <div className="w-20 h-20 bg-red-50 rounded-full flex items-center justify-center mb-6 ring-4 ring-red-50">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">Analysis Failed</h3>
        <p className="text-slate-500 max-w-sm text-center mb-6">
          {document.errorMessage || "Something went wrong while processing this document."}
        </p>
        <button className="px-6 py-2 bg-white border border-slate-200 shadow-sm rounded-lg text-slate-600 font-medium hover:bg-slate-50 transition-colors">
          Retry Analysis
        </button>
      </div>
    );
  }

  const { analysis } = document;

  return (
    <div className="flex flex-col gap-6 animate-slide-up">
      
      {/* Header Card */}
      <div className="glass-panel rounded-2xl p-6 md:p-8 relative overflow-hidden group">
         <div className="absolute top-0 right-0 p-6 opacity-10 group-hover:opacity-20 transition-opacity">
            <BrainCircuit className="w-32 h-32 text-indigo-600 transform rotate-12" />
         </div>
         
         <div className="relative z-10">
           <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-4">
              <div className="flex items-start gap-4">
                <div className="bg-indigo-600 text-white p-3 rounded-xl shadow-lg shadow-indigo-200">
                    <FileText className="w-8 h-8" />
                </div>
                <div>
                    <h1 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-tight">
                        {analysis?.title || document.name}
                    </h1>
                    <div className="flex items-center gap-3 mt-2 text-sm text-slate-500">
                        <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5" />
                            {document.uploadDate.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                        <span className="font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md">
                            {analysis?.documentType || 'Unknown Type'}
                        </span>
                    </div>
                </div>
              </div>
              
              <div className="flex flex-col items-end">
                 <div className="px-4 py-1.5 bg-green-100/50 text-green-700 rounded-full text-xs font-bold border border-green-200 flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></div>
                    Analysis Complete
                 </div>
              </div>
           </div>
         </div>
      </div>

      {/* Grid Layout for Content */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Left Column */}
        <div className="space-y-6">
            
            {/* Executive Summary */}
            <section className="glass-panel rounded-2xl p-6 animate-slide-up delay-100">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-500" />
                    Executive Summary
                </h3>
                <div className="text-slate-700 leading-relaxed text-lg">
                    {analysis?.summary}
                </div>
            </section>

             {/* Key Entities */}
             <section className="glass-panel rounded-2xl p-6 animate-slide-up delay-200">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-indigo-500" />
                    Identified Entities
                </h3>
                <div className="flex flex-wrap gap-2">
                    {analysis?.keyEntities.map((entity, idx) => (
                    <span 
                        key={idx} 
                        className="px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-medium text-slate-700 shadow-sm hover:shadow-md hover:border-indigo-200 hover:text-indigo-700 transition-all cursor-default"
                        style={{ animationDelay: `${idx * 50}ms` }}
                    >
                        {entity}
                    </span>
                    ))}
                </div>
            </section>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
            
            {/* Metrics */}
            <section className="grid grid-cols-2 gap-4 animate-slide-up delay-200">
                <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-32 hover:border-indigo-200 transition-colors">
                    <div className="flex justify-between items-start">
                        <p className="text-xs font-semibold text-slate-400 uppercase">Sentiment</p>
                        <BarChart3 className="w-4 h-4 text-slate-300" />
                    </div>
                    <p className={`text-2xl font-bold ${
                        analysis?.sentiment === 'Positive' ? 'text-green-600' : 
                        analysis?.sentiment === 'Negative' ? 'text-red-600' : 'text-slate-700'
                    }`}>
                        {analysis?.sentiment || 'Neutral'}
                    </p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                         <div className={`h-full rounded-full ${
                             analysis?.sentiment === 'Positive' ? 'bg-green-500 w-3/4' : 
                             analysis?.sentiment === 'Negative' ? 'bg-red-500 w-3/4' : 'bg-slate-400 w-1/2'
                         }`}></div>
                    </div>
                </div>

                <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between h-32 hover:border-indigo-200 transition-colors">
                     <div className="flex justify-between items-start">
                        <p className="text-xs font-semibold text-slate-400 uppercase">Confidence</p>
                        <BrainCircuit className="w-4 h-4 text-slate-300" />
                    </div>
                    <p className="text-2xl font-bold text-indigo-600">
                        {Math.round((analysis?.confidenceScore || 0) * 100)}%
                    </p>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden mt-2">
                        <div 
                          className="h-full bg-indigo-500 rounded-full transition-all duration-1000 ease-out" 
                          style={{ width: `${(analysis?.confidenceScore || 0) * 100}%` }}
                        ></div>
                    </div>
                </div>
            </section>

             {/* Action Items */}
            <section className="glass-panel rounded-2xl p-6 animate-slide-up delay-300 flex-1">
                <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
                    <ListChecks className="w-4 h-4 text-indigo-500" />
                    Recommended Actions
                </h3>
                <ul className="space-y-3">
                    {analysis?.actionItems.map((item, idx) => (
                    <li key={idx} className="flex items-start gap-3 group">
                        <div className="mt-1 w-5 h-5 rounded-full border border-indigo-200 bg-indigo-50 flex items-center justify-center shrink-0 group-hover:bg-indigo-500 group-hover:border-indigo-500 transition-colors">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 group-hover:bg-white transition-colors"></div>
                        </div>
                        <span className="text-slate-700 leading-snug group-hover:text-slate-900 transition-colors">{item}</span>
                    </li>
                    ))}
                </ul>
            </section>
        </div>

      </div>
    </div>
  );
};