import { BadgeCheck, X } from "lucide-react";

interface MobileSelectionBarProps {
  count: number;
  hiddenCount: number;
  hasUpdatePermission: boolean;
  onMarkPaid: () => void;
  onClear: () => void;
}

/** Fixed bottom bar shown while rows are selected (mobile). */
export function MobileSelectionBar({
  count,
  hiddenCount,
  hasUpdatePermission,
  onMarkPaid,
  onClear,
}: MobileSelectionBarProps) {
  if (count === 0) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 pb-[calc(env(safe-area-inset-bottom,0px)+10px)] pt-2 md:hidden">
      <div className="mx-auto flex max-w-md items-center gap-2 rounded-2xl border border-border bg-background/95 p-2.5 shadow-[0_16px_40px_rgba(15,23,42,0.18)] backdrop-blur">
        <button
          onClick={onClear}
          aria-label="Clear selection"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-muted text-muted-foreground"
        >
          <X size={16} />
        </button>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-foreground">
            {count.toLocaleString()} {count === 1 ? "line" : "lines"} selected
          </p>
          {hiddenCount > 0 && (
            <p className="truncate text-[11px] text-muted-foreground">
              {hiddenCount.toLocaleString()} hidden by filters
            </p>
          )}
        </div>
        {hasUpdatePermission && (
          <button
            onClick={onMarkPaid}
            className="flex h-9 shrink-0 items-center gap-1.5 rounded-xl bg-primary px-3 text-[12.5px] font-semibold text-primary-foreground"
          >
            <BadgeCheck size={14} />
            Mark paid
          </button>
        )}
      </div>
    </div>
  );
}
