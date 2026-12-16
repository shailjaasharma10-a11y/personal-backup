import { useState, useCallback } from "react";
import Sidebar from "./components/Sidebar";
import PreviewPanel from "./components/PreviewPanel";

const TARGET_DEFAULT_WIDTH = { mweb: 375, tablet: 768, dweb: 1280 };
const TYPE_EMOJI = { mweb: "📱", tablet: "⬜", dweb: "🖥" };
const TYPE_LABEL = { mweb: "Mobile", tablet: "Tablet", dweb: "Desktop" };

export default function App() {
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [detectedType, setDetectedType] = useState(null);
  const [detecting, setDetecting] = useState(false);

  const [targetType, setTargetType] = useState(null);
  const [frameWidth, setFrameWidth] = useState(768);

  const [converting, setConverting] = useState(false);
  const [outputHtml, setOutputHtml] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  const handleUpload = useCallback(async (file) => {
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
    setDetectedType(null);
    setOutputHtml(null);
    setAnalysis(null);
    setError(null);
    setTargetType(null);
    setDetecting(true);

    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/detect", { method: "POST", body: form });
      if (!res.ok) throw new Error("Detection failed");
      const data = await res.json();
      setDetectedType(data.type);

      const others = ["mweb", "tablet", "dweb"].filter((t) => t !== data.type);
      const defaultTarget = others[0];
      setTargetType(defaultTarget);
      setFrameWidth(TARGET_DEFAULT_WIDTH[defaultTarget]);
    } catch {
      setError("Detection failed. Please try again.");
    } finally {
      setDetecting(false);
    }
  }, []);

  const handleClear = useCallback(() => {
    setImageFile(null);
    setImagePreview(null);
    setDetectedType(null);
    setTargetType(null);
    setOutputHtml(null);
    setAnalysis(null);
    setError(null);
    setDetecting(false);
    setConverting(false);
  }, []);

  const handleTargetChange = useCallback((t) => {
    setTargetType(t);
    setFrameWidth(TARGET_DEFAULT_WIDTH[t]);
    setOutputHtml(null);
    setAnalysis(null);
    setError(null);
  }, []);

  const triggerConvert = useCallback(
    async (tType, tWidth, file, detected) => {
      if (!file || !detected) return;
      setConverting(true);
      setOutputHtml(null);
      setAnalysis(null);
      setError(null);

      try {
        const form = new FormData();
        form.append("file", file);
        form.append("detected_type", detected);
        form.append("target_type", tType);
        form.append("target_width", String(tWidth));

        const res = await fetch("/api/convert", { method: "POST", body: form });
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.detail || "Conversion failed");
        }
        const data = await res.json();
        setOutputHtml(data.html);
        setAnalysis(data.analysis);
      } catch (e) {
        setError(e.message || "Conversion failed. Please try again.");
      } finally {
        setConverting(false);
      }
    },
    []
  );

  const handleConvert = useCallback(() => {
    if (targetType && detectedType && imageFile) {
      triggerConvert(targetType, frameWidth, imageFile, detectedType);
    }
  }, [targetType, detectedType, frameWidth, imageFile, triggerConvert]);

  const handleQuickSet = useCallback(
    (px) => {
      setFrameWidth(px);
      const map = { 375: "mweb", 768: "tablet", 1280: "dweb" };
      const newTarget = map[px];
      if (newTarget && newTarget !== detectedType && imageFile && detectedType) {
        setTargetType(newTarget);
        setOutputHtml(null);
        setAnalysis(null);
        setError(null);
        triggerConvert(newTarget, px, imageFile, detectedType);
      }
    },
    [detectedType, imageFile, triggerConvert]
  );

  const breadcrumb =
    detectedType && targetType ? (
      <span className="text-[13px] text-[#6B6B6B] flex items-center gap-1.5">
        <span className="px-2 py-0.5 rounded-pill text-[11px] font-medium bg-[#F5F5F3] border border-[#E5E5E3]">
          {TYPE_EMOJI[detectedType]} {TYPE_LABEL[detectedType]}
        </span>
        <span className="text-[#CCCCCC]">→</span>
        <span className="px-2 py-0.5 rounded-pill text-[11px] font-medium bg-[#F5F5F3] border border-[#E5E5E3]">
          {TYPE_EMOJI[targetType]} {TYPE_LABEL[targetType]}
        </span>
      </span>
    ) : (
      <span className="text-[13px] text-[#AAAAAA]">Upload a screenshot to start</span>
    );

  return (
    <div className="flex h-screen overflow-hidden" style={{ fontFamily: "Inter, system-ui, sans-serif" }}>
      <Sidebar
        imagePreview={imagePreview}
        onUpload={handleUpload}
        onClear={handleClear}
        detectedType={detectedType}
        detecting={detecting}
        targetType={targetType}
        onTargetChange={handleTargetChange}
        frameWidth={frameWidth}
        onFrameWidthChange={setFrameWidth}
        onQuickSet={handleQuickSet}
        onConvert={handleConvert}
        converting={converting}
        analysis={analysis}
      />

      <div className="flex-1 flex flex-col overflow-hidden dot-grid">
        {/* Top bar */}
        <div className="flex items-center justify-between px-6 bg-white border-b border-[#E5E5E3] shrink-0" style={{ height: 52 }}>
          <div>{breadcrumb}</div>
          {(detectedType || targetType) && (
            <span className="text-[12px] text-[#6B6B6B] bg-[#F5F5F3] border border-[#E5E5E3] px-2.5 py-1 rounded-pill">
              Previewing at {frameWidth}px
            </span>
          )}
        </div>

        {/* Preview zone */}
        <div className="flex-1 overflow-auto p-6">
          <div className="grid grid-cols-2 gap-5 h-full" style={{ minHeight: 0 }}>
            <PreviewPanel
              type="input"
              imagePreview={imagePreview}
              detectedType={detectedType}
              targetType={targetType}
              frameWidth={frameWidth}
            />
            <PreviewPanel
              type="output"
              imagePreview={imagePreview}
              detectedType={detectedType}
              targetType={targetType}
              html={outputHtml}
              loading={converting}
              error={error}
              frameWidth={frameWidth}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
