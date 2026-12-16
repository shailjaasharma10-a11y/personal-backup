import { ReactNode } from "react";
import { ChevronRight } from "lucide-react";

export function Carousel<T>({
  items,
  renderItem,
  title,
  itemCount,
  onViewAll,
  emptyMessage = "No items",
  className = "",
}: {
  items: T[];
  renderItem: (item: T, index: number) => ReactNode;
  title: string;
  itemCount: number;
  onViewAll?: () => void;
  emptyMessage?: string;
  className?: string;
}) {
  return (
    <div className={`flex flex-col gap-3 ${className}`}>
      {/* Title with count badge */}
      <div className="flex items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <h2 className="font-display text-[20px] font-black text-brand-ink">
            {title}
          </h2>
          <span className="inline-flex items-center justify-center bg-brand-primary/15 text-brand-primary rounded-full w-6 h-6 text-[12px] font-bold">
            {itemCount}
          </span>
        </div>
        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="flex items-center gap-1 text-brand-primary text-[13px] font-bold active:scale-95 transition-transform"
          >
            View All
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontal carousel */}
      {items.length > 0 ? (
        <div className="overflow-x-auto no-scrollbar px-6">
          <div className="flex gap-3">
            {items.map((item, idx) => (
              <div
                key={idx}
                className="shrink-0 w-[calc(100vw-48px-12px)] sm:w-[280px] md:w-[320px] lg:w-[360px]"
              >
                {renderItem(item, idx)}
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="px-6 py-6 text-center text-brand-muted text-[13px] font-medium">
          {emptyMessage}
        </div>
      )}
    </div>
  );
}
