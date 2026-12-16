import { useRef, useState } from "react";
import { Upload, X } from "lucide-react";

const TYPE_BADGE = {
  mweb: { bg: "bg-[#EFF4FF]", text: "text-[#1A6EFF]", label: "📱 Mobile · ~375px" },
  tablet: { bg: "bg-[#FFF7ED]", text: "text-[#D97706]", label: "⬜ Tablet · ~768px" },
  dweb: { bg: "bg-[#F0FDF4]", text: "text-[#16A34A]", label: "🖥 Desktop · ~1280px" },
};

export default function UploadZone({ onUpload, preview, detectedType, detecting, onClear }) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef(null);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith("image/")) return;
    onUpload(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const badge = detectedType ? TYPE_BADGE[detectedType] : null;

  return (
    <div className="flex flex-col gap-2">
      <div
        className={`relative rounded-[12px] overflow-hidden cursor-pointer transition-all duration-150
          ${dragging ? "border-[1.5px] border-[#1A6EFF] bg-[#EFF4FF]" : "border-[1.5px] border-dashed border-[#CCCCCC] bg-white"}`}
        style={{ height: 160 }}
        onClick={() => !preview && inputRef.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
      >
        {preview ? (
          <>
            <img src={preview} alt="Uploaded screenshot" className="w-full h-full object-cover" />
            <button
              onClick={(e) => { e.stopPropagation(); onClear(); }}
              className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-white border border-[#E5E5E3] flex items-center justify-center hover:bg-[#F5F5F3] transition-colors"
            >
              <X size={11} color="#111" strokeWidth={2.5} />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center justify-center h-full gap-1.5">
            {detecting ? (
              <div className="flex flex-col items-center gap-2">
                <div className="w-5 h-5 border-2 border-[#CCCCCC] border-t-[#1A6EFF] rounded-full animate-spin" />
                <span className="text-[11px] text-[#AAAAAA]">Detecting…</span>
              </div>
            ) : (
              <>
                <Upload size={20} color="#AAAAAA" />
                <span className="text-[12px] text-[#6B6B6B]">Drop screenshot</span>
                <span className="text-[11px] text-[#AAAAAA]">or click to browse</span>
              </>
            )}
          </div>
        )}
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFile(e.target.files[0])}
      />

      {badge && (
        <div className={`stagger-in stagger-1 inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-[12px] font-medium ${badge.bg} ${badge.text} self-start`}>
          {badge.label}
        </div>
      )}

      {detecting && !badge && (
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-pill text-[12px] bg-[#F5F5F3] text-[#AAAAAA] animate-pulse self-start">
          Detecting viewport…
        </div>
      )}
    </div>
  );
}
