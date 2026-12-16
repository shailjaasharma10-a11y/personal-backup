import { useEffect, useState } from "react";
import { Upload, Sparkles } from "lucide-react";

const SOURCE_BADGE = {
  mweb: { bg: "bg-[#EFF4FF]", text: "text-[#1A6EFF]", label: "mweb · 375px" },
  tablet: { bg: "bg-[#FFF7ED]", text: "text-[#D97706]", label: "tablet · 768px" },
  dweb: { bg: "bg-[#F0FDF4]", text: "text-[#16A34A]", label: "dweb · 1280px" },
};

function SkeletonShimmer() {
  return (
    <div className="p-4 flex flex-col gap-3">
      <div className="skeleton h-8 rounded-lg w-3/4" />
      <div className="skeleton h-4 rounded w-full" />
      <div className="skeleton h-4 rounded w-5/6" />
      <div className="skeleton h-32 rounded-xl w-full" />
      <div className="skeleton h-4 rounded w-2/3" />
      <div className="skeleton h-4 rounded w-full" />
      <div className="skeleton h-20 rounded-xl w-full" />
      <div className="skeleton h-4 rounded w-3/4" />
    </div>
  );
}

export default function PreviewPanel({
  type,
  imagePreview,
  detectedType,
  targetType,
  html,
  loading,
  error,
  frameWidth,
}) {
  const isInput = type === "input";
  const [iframeLoaded, setIframeLoaded] = useState(false);

  useEffect(() => { setIframeLoaded(false); }, [html]);

  const sourceBadge = detectedType ? SOURCE_BADGE[detectedType] : null;
  const targetBadge = targetType ? SOURCE_BADGE[targetType] : null;
  const isEmpty = isInput ? !imagePreview : !html && !loading && !error;

  return (
    <div className="flex flex-col border border-[#E5E5E3] rounded-card bg-white overflow-hidden transition-transform duration-200 hover:scale-[1.005]" style={{ minWidth: 0 }}>
      {/* Header */}
      <div className="flex items-center justify-between px-4 border-b border-[#E5E5E3] shrink-0" style={{ height: 40 }}>
        <span className="text-[12px] font-medium text-[#111]">
          {isInput ? "Input" : "AI Output"}
        </span>
        <div className="flex items-center gap-1.5">
          {isInput && sourceBadge && (
            <span className={`text-[11px] font-medium px-2 py-0.5 rounded-pill ${sourceBadge.bg} ${sourceBadge.text}`}>
              {sourceBadge.label}
            </span>
          )}
          {!isInput && targetBadge && (
            <>
              <span className={`text-[11px] font-medium px-2 py-0.5 rounded-pill ${targetBadge.bg} ${targetBadge.text}`}>
                {targetBadge.label}
              </span>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-pill bg-[#F3E8FF] text-[#7C3AED]">
                ⚡ AI
              </span>
            </>
          )}
        </div>
      </div>

      {/* Body */}
      <div className="relative overflow-auto bg-[#F9F9F9]" style={{ height: 560 }}>
        {isEmpty && (
          <div className="flex flex-col items-center justify-center h-full gap-2 border-[1.5px] border-dashed border-[#E5E5E3] m-3 rounded-xl">
            {isInput ? (
              <>
                <Upload size={22} color="#AAAAAA" />
                <span className="text-[13px] text-[#AAAAAA]">Upload a screenshot to begin</span>
              </>
            ) : (
              <>
                <Sparkles size={22} color="#AAAAAA" />
                <span className="text-[13px] text-[#AAAAAA]">Converted layout appears here</span>
              </>
            )}
          </div>
        )}

        {isInput && imagePreview && (
          <img src={imagePreview} alt="Input screenshot" className="w-full h-full object-contain" />
        )}

        {!isInput && loading && <SkeletonShimmer />}

        {!isInput && error && !loading && (
          <div className="flex items-center justify-center h-full p-4">
            <span className="text-[12px] text-white bg-[#FF4444] px-3 py-1.5 rounded-pill">
              {error}
            </span>
          </div>
        )}

        {!isInput && html && !loading && (
          <div className="overflow-auto h-full flex justify-center" style={{ background: "#F9F9F9" }}>
            <iframe
              srcDoc={html}
              title="Converted layout"
              style={{
                width: frameWidth,
                minWidth: frameWidth,
                height: "100%",
                border: "none",
                background: "white",
                opacity: iframeLoaded ? 1 : 0,
                transition: "opacity 300ms ease",
              }}
              onLoad={() => setIframeLoaded(true)}
              sandbox="allow-scripts allow-same-origin"
            />
          </div>
        )}
      </div>
    </div>
  );
}
