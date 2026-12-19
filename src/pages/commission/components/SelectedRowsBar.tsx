import { BadgeCheck } from "lucide-react";

interface SelectedRowsBarProps {
  count: number;
  hiddenCount: number;
  hasUpdatePermission: boolean;
  onMarkPaid: () => void;
  onClear: () => void;
}

/** Shown when rows are selected: count, hidden-by-filter note, quick actions. */
export function SelectedRowsBar({
  count,
  hiddenCount,
  hasUpdatePermission,
  onMarkPaid,
  onClear,
}: SelectedRowsBarProps) {
  if (count === 0) return null;

  return (
    <div className="selbar">
      <b>
        {count.toLocaleString()} {count === 1 ? "line" : "lines"} selected
      </b>
      {hiddenCount > 0 && (
        <span className="muted">({hiddenCount.toLocaleString()} hidden by filters)</span>
      )}
      <span className="spacer" />
      {hasUpdatePermission && (
        <button className="cmz-btn cmz-btn-primary cmz-btn-sm" onClick={onMarkPaid}>
          <BadgeCheck size={14} />
          Mark as paid
        </button>
      )}
      <button className="cmz-btn cmz-btn-outline cmz-btn-sm" onClick={onClear}>
        Clear
      </button>
    </div>
  );
}
