const TARGETS = [
  { key: "mweb", label: "Mobile" },
  { key: "tablet", label: "Tablet" },
  { key: "dweb", label: "Desktop" },
];

export default function TargetSelector({ selected, detectedType, onChange }) {
  return (
    <div className="flex gap-1.5">
      {TARGETS.map(({ key, label }) => {
        const isActive = selected === key;
        const isDisabled = key === detectedType || !detectedType;

        return (
          <button
            key={key}
            disabled={isDisabled}
            onClick={() => !isDisabled && onChange(key)}
            onMouseDown={(e) => { if (!isDisabled) e.currentTarget.style.transform = "scale(0.97)"; }}
            onMouseUp={(e) => { e.currentTarget.style.transform = ""; }}
            className={`flex-1 h-9 text-[12px] font-medium rounded-btn border transition-all duration-100
              ${isActive
                ? "bg-[#1A6EFF] border-[#1A6EFF] text-white"
                : isDisabled
                ? "bg-[#F5F5F3] border-[#E5E5E3] text-[#CCCCCC] cursor-not-allowed"
                : "bg-[#F5F5F3] border-[#E5E5E3] text-[#6B6B6B] hover:border-[#CCCCCC] hover:text-[#111] cursor-pointer"
              }`}
          >
            {label}
          </button>
        );
      })}
    </div>
  );
}
