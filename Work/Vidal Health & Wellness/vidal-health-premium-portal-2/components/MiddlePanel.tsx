import React from 'react';
import WidgetSystem from './widgets/WidgetSystem';
import { WidgetType, FileData, ExtractedData } from '../types';

interface MiddlePanelProps {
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

const MiddlePanel: React.FC<MiddlePanelProps> = ({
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
  return (
    <main className="flex-1 bg-[#F5F7FA] overflow-y-auto relative p-4 md:p-8 scroll-smooth" id="widget-container">
      <div className="max-w-3xl mx-auto space-y-6 pb-20">
        <WidgetSystem 
          currentWidget={currentWidget}
          setCurrentWidget={setCurrentWidget}
          addMessage={addMessage}
          uploadedFiles={uploadedFiles}
          setUploadedFiles={setUploadedFiles}
          isProcessing={isProcessing}
          setIsProcessing={setIsProcessing}
          formData={formData}
          setFormData={setFormData}
        />
      </div>
    </main>
  );
};

export default MiddlePanel;