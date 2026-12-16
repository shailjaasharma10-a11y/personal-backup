export function FeedToggle({
  activeTab,
  onTabChange,
}: {
  activeTab: "myOrg" | "global";
  onTabChange: (tab: "myOrg" | "global") => void;
}) {
  return (
    <div className="flex items-center gap-2 px-6 py-3 border-b border-brand-border">
      <button
        type="button"
        onClick={() => onTabChange("myOrg")}
        className={`flex-1 py-2 rounded-[12px] text-[13px] font-bold transition-colors ${
          activeTab === "myOrg"
            ? "bg-brand-primary text-white"
            : "bg-brand-surface text-brand-muted active:scale-95"
        }`}
      >
        My Org
      </button>
      <button
        type="button"
        onClick={() => onTabChange("global")}
        className={`flex-1 py-2 rounded-[12px] text-[13px] font-bold transition-colors ${
          activeTab === "global"
            ? "bg-brand-primary text-white"
            : "bg-brand-surface text-brand-muted active:scale-95"
        }`}
      >
        Global
      </button>
    </div>
  );
}
