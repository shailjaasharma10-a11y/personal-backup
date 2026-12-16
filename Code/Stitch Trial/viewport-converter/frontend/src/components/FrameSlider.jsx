const QUICK = [375, 768, 1280];

export default function FrameSlider({ value, onChange, onQuickSet }) {
  const fillPct = ((value - 320) / (1600 - 320)) * 100;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <input
          type="range"
          min={320}
          max={1600}
          step={10}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="flex-1 slider-filled"
          style={{ "--fill-pct": `${fillPct}%` }}
        />
        <span className="text-[12px] text-[#1A6EFF] bg-[#EFF4FF] rounded-pill px-2 py-0.5 whitespace-nowrap shrink-0">
          {value}px
        </span>
      </div>
      <div className="flex gap-1">
        {QUICK.map((px) => (
          <button
            key={px}
            onClick={() => onQuickSet(px)}
            className={`flex-1 text-[11px] py-1 rounded-[6px] border transition-all duration-100
              ${value === px
                ? "bg-[#EFF4FF] border-[#1A6EFF] text-[#1A6EFF]"
                : "bg-[#F5F5F3] border-[#E5E5E3] text-[#6B6B6B] hover:border-[#CCCCCC]"
              }`}
          >
            {px}
          </button>
        ))}
      </div>
    </div>
  );
}
