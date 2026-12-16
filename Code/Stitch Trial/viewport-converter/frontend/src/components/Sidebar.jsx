import { ArrowLeftRight } from "lucide-react";
import UploadZone from "./UploadZone";
import TargetSelector from "./TargetSelector";
import FrameSlider from "./FrameSlider";
import AnalysisBox from "./AnalysisBox";

const SectionLabel = ({ children }) => (
  <span className="text-[10px] font-medium tracking-widest text-[#AAAAAA] uppercase">
    {children}
  </span>
);

const Divider = () => <div className="border-t border-[#E5E5E3] -mx-4" />;

export default function Sidebar({
  imagePreview,
  onUpload,
  onClear,
  detectedType,
  detecting,
  targetType,
  onTargetChange,
  frameWidth,
  onFrameWidthChange,
  onQuickSet,
  onConvert,
  converting,
  analysis,
}) {
  const canConvert =
    imagePreview && detectedType && targetType && targetType !== detectedType && !converting;

  return (
    <div className="flex flex-col h-full bg-white border-r border-[#E5E5E3] shrink-0 overflow-y-auto" style={{ width: 260 }}>
      <div className="flex flex-col gap-4 p-4 flex-1">
        {/* App identity */}
        <div className="stagger-in stagger-1 flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <ArrowLeftRight size={20} color="#1A6EFF" strokeWidth={2} />
            <span className="text-[15px] font-semibold text-[#111]">ViewShift</span>
          </div>
          <span className="text-[12px] text-[#6B6B6B] ml-7">Viewport converter</span>
        </div>

        <Divider />

        {/* Upload */}
        <div className="stagger-in stagger-2 flex flex-col gap-2">
          <SectionLabel>Input Screen</SectionLabel>
          <UploadZone
            onUpload={onUpload}
            preview={imagePreview}
            detectedType={detectedType}
            detecting={detecting}
            onClear={onClear}
          />
        </div>

        <Divider />

        {/* Target selector */}
        <div className="stagger-in stagger-3 flex flex-col gap-2">
          <SectionLabel>Convert To</SectionLabel>
          <TargetSelector
            selected={targetType}
            detectedType={detectedType}
            onChange={onTargetChange}
          />
        </div>

        <Divider />

        {/* Frame width */}
        <div className="stagger-in stagger-4 flex flex-col gap-2">
          <SectionLabel>Frame Width</SectionLabel>
          <FrameSlider
            value={frameWidth}
            onChange={onFrameWidthChange}
            onQuickSet={onQuickSet}
          />
        </div>

        <Divider />

        {/* Convert button */}
        <div className="stagger-in stagger-5">
          <button
            onClick={onConvert}
            disabled={!canConvert}
            className={`w-full h-11 text-[14px] font-medium rounded-btn transition-all duration-100
              ${canConvert
                ? "bg-[#1A6EFF] text-white hover:bg-[#1557D4] active:scale-[0.98] cursor-pointer"
                : "bg-[#E5E5E3] text-[#AAAAAA] cursor-not-allowed"
              }`}
          >
            {converting ? (
              <span className="flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Converting…
              </span>
            ) : (
              "Convert →"
            )}
          </button>
        </div>

        {/* Analysis */}
        {analysis && <AnalysisBox analysis={analysis} />}
      </div>
    </div>
  );
}
