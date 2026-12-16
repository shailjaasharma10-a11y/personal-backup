import React from 'react';
import { DocumentItem, DocumentStatus } from '../types';
import { File, CheckCircle2, AlertCircle, Loader2, Trash2, ChevronRight, FileText } from 'lucide-react';

interface DocumentListProps {
  documents: DocumentItem[];
  onSelect: (id: string) => void;
  selectedId: string | null;
  onDelete: (id: string) => void;
}

export const DocumentList: React.FC<DocumentListProps> = ({ documents, onSelect, selectedId, onDelete }) => {
  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
        <div className="w-12 h-12 bg-slate-100/50 rounded-full flex items-center justify-center mb-3">
             <FileText className="w-6 h-6 opacity-40" />
        </div>
        <p className="text-sm font-medium">No documents yet</p>
      </div>
    );
  }

  return (
    <ul className="divide-y divide-slate-100/50">
      {documents.map((doc, index) => (
        <li 
          key={doc.id}
          style={{ animationDelay: `${index * 50}ms` }}
          className={`
            group relative p-4 transition-all duration-200 cursor-pointer animate-slide-up
            ${selectedId === doc.id 
                ? 'bg-indigo-50/60 border-l-4 border-indigo-500 pl-[calc(1rem-4px)]' 
                : 'hover:bg-slate-50 border-l-4 border-transparent pl-[calc(1rem-4px)]'
            }
          `}
          onClick={() => onSelect(doc.id)}
        >
          <div className="flex items-start gap-3">
            {/* Icon Status */}
            <div className="mt-0.5 flex-shrink-0 relative">
              <div className={`
                 w-10 h-10 rounded-xl flex items-center justify-center transition-colors
                 ${selectedId === doc.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-100 text-slate-500'}
              `}>
                  {doc.status === DocumentStatus.PENDING && <File className="w-5 h-5" />}
                  {doc.status === DocumentStatus.PROCESSING && <Loader2 className="w-5 h-5 animate-spin" />}
                  {doc.status === DocumentStatus.COMPLETED && <FileText className="w-5 h-5" />}
                  {doc.status === DocumentStatus.ERROR && <AlertCircle className="w-5 h-5" />}
              </div>
              
              {/* Status Dot Overlay */}
              <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow-sm">
                  {doc.status === DocumentStatus.COMPLETED && <CheckCircle2 className="w-4 h-4 text-green-500 fill-green-50" />}
                  {doc.status === DocumentStatus.ERROR && <AlertCircle className="w-4 h-4 text-red-500 fill-red-50" />}
              </div>
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              <div className="flex justify-between items-start">
                <h4 className={`text-sm font-semibold truncate pr-2 ${selectedId === doc.id ? 'text-indigo-900' : 'text-slate-800'}`}>
                  {doc.name}
                </h4>
              </div>
              <div className="flex items-center gap-2 mt-1.5">
                 <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-slate-100 text-slate-500">
                    {(doc.size / 1024).toFixed(1)} KB
                 </span>
                 {doc.status === DocumentStatus.PROCESSING && (
                    <span className="text-[10px] text-indigo-500 font-medium animate-pulse">Analyzing...</span>
                 )}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center self-center pl-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button 
                onClick={(e) => { e.stopPropagation(); onDelete(doc.id); }}
                className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete document"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
};