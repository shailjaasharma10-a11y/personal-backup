export default function AnalysisBox({ analysis }) {
  if (!analysis) return null;

  const bullets = analysis
    .split("\n")
    .filter((line) => line.trim().startsWith("•"))
    .map((line) => line.replace(/^•\s*/, "").trim())
    .slice(0, 4);

  return (
    <div className="slide-up bg-[#F8FAFF] border border-[#DBEAFE] rounded-btn p-3 flex flex-col gap-2">
      <span className="text-[10px] font-medium tracking-widest text-[#AAAAAA] uppercase">
        Layout Decisions
      </span>
      <ul className="flex flex-col gap-1.5">
        {bullets.map((bullet, i) => (
          <li key={i} className="flex items-start gap-2 text-[12px] text-[#111] leading-relaxed">
            <span className="shrink-0 mt-[5px] rounded-full bg-[#1A6EFF]" style={{ width: 5, height: 5, minWidth: 5, minHeight: 5 }} />
            {bullet}
          </li>
        ))}
      </ul>
    </div>
  );
}
