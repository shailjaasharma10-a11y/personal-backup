
import React, { useEffect, useRef } from 'react';
import { WidgetType, FileData, ExtractedData } from '../../types';
import { MOCK_EXTRACTED_DATA } from '../../constants';

// Sub-widgets
import ClarificationWidget from './ClarificationWidget';
import PreFlightWidget from './PreFlightWidget';
import UploadWidget from './UploadWidget';
import ExtractionWidget from './ExtractionWidget';
import FormWidget from './FormWidget';
import SummaryWidget from './SummaryWidget';
import SuccessWidget from './SuccessWidget';

interface WidgetSystemProps {
  currentWidget: WidgetType | null;
  setCurrentWidget: (w: WidgetType) => void;
  addMessage: (text: string, sender: 'user' | 'ai') => void;
  uploadedFiles: FileData[];
  setUploadedFiles: React.Dispatch<React.SetStateAction<FileData[]>>;
  isProcessing: boolean;
  setIsProcessing: React.Dispatch<React.SetStateAction<boolean>>;
  formData: ExtractedData;
  setFormData: React.Dispatch<React.SetStateAction<ExtractedData>>;
}

const WidgetSystem: React.FC<WidgetSystemProps> = ({ 
  currentWidget, 
  setCurrentWidget, 
  addMessage,
  uploadedFiles,
  setUploadedFiles,
  isProcessing,
  setIsProcessing,
  formData,
  setFormData
}) => {
  
  const prevFileCount = useRef(0);

  // 2. Smart Prompting Chat Logic
  useEffect(() => {
     if (currentWidget === 'upload') {
        const count = uploadedFiles.length;
        if (count > prevFileCount.current) {
           // Files were added
           if (count === 1) {
              const type = uploadedFiles[0].docType;
              const typeLabel = type === 'bill' ? 'Medical Bill' : type === 'discharge' ? 'Discharge Summary' : 'Receipt';
              addMessage(`Great! I have your ${typeLabel}. I still need the other 2 documents to proceed efficiently.`, 'ai');
           } else if (count === 2) {
              addMessage(`Almost there! Just one document remaining.`, 'ai');
           } else if (count === 3) {
              addMessage(`Perfect! I have all 3 required documents. Analyzing them now...`, 'ai');
           }
        }
        prevFileCount.current = count;
     }
  }, [uploadedFiles, currentWidget, addMessage]);

  const handleClarificationChoice = (choice: string) => {
    addMessage(`I'd like to ${choice.toLowerCase()}.`, 'user');
    setTimeout(() => {
      addMessage("Understood. Let's get that started for you.", 'ai');
      setCurrentWidget('preflight');
    }, 500);
  };

  const handlePreFlightStart = () => {
    addMessage("I have everything ready.", 'user');
    setTimeout(() => {
      addMessage("Great! Please upload your documents using your computer or phone camera.", 'ai');
      setCurrentWidget('upload');
    }, 500);
  };

  const handleFileUpload = (files: FileData[]) => {
    setUploadedFiles(files);
  };

  // 6. Manual Continue Handler
  const handleUploadContinue = () => {
     if (uploadedFiles.length < 3) {
        addMessage(`Proceeding with partial documents.`, 'user');
        setTimeout(() => {
           addMessage(`Okay, I'll do my best with what we have. Note that this might require manual review later.`, 'ai');
           startExtraction();
        }, 800);
     } else {
        addMessage(`All documents uploaded.`, 'user');
        startExtraction();
     }
  };

  const startExtraction = () => {
     setIsProcessing(true);
     setTimeout(() => {
        setIsProcessing(false);
        addMessage("I've analyzed your documents. It looks like a Knee Replacement claim. Here is what I found.", 'ai');
        setFormData(MOCK_EXTRACTED_DATA);
        setCurrentWidget('extraction');
     }, 2500);
  };

  const handleExtractionConfirm = () => {
    addMessage("The data looks correct.", 'user');
    setTimeout(() => {
       addMessage("Perfect. I've pre-filled the claim form for you. Please double check the details, especially the bank info.", 'ai');
       setCurrentWidget('form');
    }, 600);
  };

  const handleFormSubmit = () => {
    addMessage("Submitting the claim now.", 'user');
    setCurrentWidget('summary');
  };

  const handleSummaryConfirm = () => {
    setTimeout(() => {
      setCurrentWidget('success');
      addMessage("Congratulations! Your claim has been successfully submitted.", 'ai');
    }, 1500);
  };
  
  const getWidgetIndex = (w: WidgetType) => {
    const order: WidgetType[] = ['clarification', 'preflight', 'upload', 'extraction', 'form', 'summary', 'success'];
    return order.indexOf(w);
  };

  const currentIdx = currentWidget ? getWidgetIndex(currentWidget) : -1;

  return (
    <div className="flex flex-col gap-6">
      {currentIdx >= 0 && (
        <ClarificationWidget 
          isActive={currentWidget === 'clarification'} 
          onSelect={handleClarificationChoice} 
          isCompleted={currentIdx > 0}
        />
      )}
      
      {currentIdx >= 1 && (
        <PreFlightWidget 
          isActive={currentWidget === 'preflight'}
          onStart={handlePreFlightStart}
          isCompleted={currentIdx > 1}
        />
      )}

      {currentIdx >= 2 && (
        <UploadWidget 
          isActive={currentWidget === 'upload'}
          files={uploadedFiles}
          onUpload={handleFileUpload}
          onContinue={handleUploadContinue}
          isCompleted={currentIdx > 2}
        />
      )}

      {currentIdx >= 3 && (
        <ExtractionWidget 
           isActive={currentWidget === 'extraction'}
           data={formData}
           onConfirm={handleExtractionConfirm}
           isCompleted={currentIdx > 3}
        />
      )}

      {currentIdx >= 4 && (
        <FormWidget 
           isActive={currentWidget === 'form'}
           data={formData}
           onSubmit={handleFormSubmit}
           isCompleted={currentIdx > 4}
        />
      )}
      
      {currentIdx >= 5 && (
        <SummaryWidget
           isActive={currentWidget === 'summary'}
           data={formData}
           onConfirm={handleSummaryConfirm}
           isCompleted={currentIdx > 5}
        />
      )}

      {currentIdx >= 6 && (
        <SuccessWidget isActive={currentWidget === 'success'} />
      )}
    </div>
  );
};

export default WidgetSystem;
