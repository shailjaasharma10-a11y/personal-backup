import { Bell, User } from "lucide-react";

export function Header({
  notificationCount = 0,
  onProfileClick,
}: {
  notificationCount?: number;
  onProfileClick?: () => void;
}) {
  return (
    <div className="flex items-center justify-between px-6 py-4 border-b border-brand-border bg-brand-paper">
      {/* Logo/Title */}
      <div>
        <h1 className="font-display text-[24px] font-black text-brand-ink">
          Rally
        </h1>
      </div>

      {/* Right actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button
          type="button"
          className="relative w-10 h-10 rounded-full flex items-center justify-center hover:bg-brand-surface active:scale-95 transition-transform"
        >
          <Bell className="w-5 h-5 text-brand-ink" />
          {notificationCount > 0 && (
            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
              {notificationCount > 9 ? "9+" : notificationCount}
            </span>
          )}
        </button>

        {/* User avatar */}
        <button
          type="button"
          onClick={onProfileClick}
          className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-primary/60 flex items-center justify-center text-white font-bold hover:scale-105 active:scale-95 transition-transform"
        >
          <User className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}
