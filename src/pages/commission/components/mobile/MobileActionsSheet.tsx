import {
  BadgeCheck,
  Clock,
  PauseCircle,
  RotateCcw,
  Trash2,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "../../../../components/ui/sheet";
import type { CommissionStatus } from "../../../../api/commission";

interface MobileActionsSheetProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedCount: number;
  filteredCount: number;
  onOpenAction: (status: CommissionStatus, scope: "selected" | "all-matching") => void;
  onClearSelection: () => void;
}

const ACTION_ORDER: CommissionStatus[] = [
  "paid",
  "unpaid",
  "pending",
  "hold",
  "cancelled",
  "removed",
];

const ACTION_LABEL: Record<CommissionStatus, string> = {
  paid: "Mark as paid",
  unpaid: "Mark as unpaid",
  pending: "Mark as pending",
  hold: "Put on hold",
  cancelled: "Cancel commissions",
  removed: "Remove commissions",
};

/** Maps a status to its badge color-token prefix (note: "cancelled" uses "cancel"). */
const STATUS_VAR: Record<CommissionStatus, string> = {
  pending: "pending",
  unpaid: "unpaid",
  paid: "paid",
  hold: "hold",
  cancelled: "cancel",
  removed: "removed",
};

const STATUS_ICON: Record<CommissionStatus, LucideIcon> = {
  paid: BadgeCheck,
  unpaid: RotateCcw,
  pending: Clock,
  hold: PauseCircle,
  cancelled: XCircle,
  removed: Trash2,
};

/** Small colored icon chip reusing the existing status badge tokens. */
function ActionIcon({ status }: { status: CommissionStatus }) {
  const Icon = STATUS_ICON[status];
  const v = STATUS_VAR[status];
  return (
    <span
      className="grid h-8 w-8 shrink-0 place-items-center rounded-lg"
      style={{
        background: `hsl(var(--s-${v}-bg))`,
        color: `hsl(var(--s-${v}-fg))`,
      }}
    >
      <Icon size={15} />
    </span>
  );
}

/** Bulk status actions for both "selected rows" and "all matching rows" (mobile). */
export function MobileActionsSheet({
  open,
  onOpenChange,
  selectedCount,
  filteredCount,
  onOpenAction,
  onClearSelection,
}: MobileActionsSheetProps) {
  const act = (status: CommissionStatus, scope: "selected" | "all-matching") => {
    onOpenAction(status, scope);
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="bottom" className="cmz-dialog max-h-[82vh] overflow-y-auto rounded-t-3xl">
        <SheetHeader className="pb-2 text-left">
          <SheetTitle className="text-base font-semibold text-foreground">Bulk actions</SheetTitle>
        </SheetHeader>

        <div className="space-y-5 pb-4">
          <div>
            <div className="mb-2 flex items-center justify-between">
              <h3 className="text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
                {selectedCount > 0
                  ? `Apply to ${selectedCount.toLocaleString()} selected ${
                      selectedCount === 1 ? "line" : "lines"
                    }`
                  : "Select rows to apply an action"}
              </h3>
              {selectedCount > 0 && (
                <button className="text-[12px] font-medium text-muted-foreground" onClick={onClearSelection}>
                  Clear
                </button>
              )}
            </div>
            <div className="space-y-1.5">
              {ACTION_ORDER.map((status) => (
                <button
                  key={status}
                  disabled={selectedCount === 0}
                  onClick={() => act(status, "selected")}
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-left text-[13.5px] font-medium text-foreground disabled:opacity-40 active:bg-muted"
                >
                  <ActionIcon status={status} />
                  {ACTION_LABEL[status]}
                </button>
              ))}
            </div>
          </div>

          <div>
            <h3 className="mb-2 text-[12px] font-semibold uppercase tracking-wide text-muted-foreground">
              All matching rows ({filteredCount.toLocaleString()})
            </h3>
            <p className="mb-2 text-[12px] text-muted-foreground">
              Applies to every row matching the current filters — not just this page.
            </p>
            <div className="space-y-1.5">
              {ACTION_ORDER.map((status) => (
                <button
                  key={status}
                  onClick={() => act(status, "all-matching")}
                  className="flex w-full items-center gap-3 rounded-xl border border-border px-3 py-2.5 text-left text-[13.5px] font-medium text-foreground active:bg-muted"
                >
                  <ActionIcon status={status} />
                  {ACTION_LABEL[status]} (all matching)
                </button>
              ))}
            </div>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
