import { useEffect, useMemo, useState } from "react";
import { Check, Minus } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "../../../components/ui/dialog";
import type { Commission, CommissionStatus } from "../../../api/commission";
import { STATUS_LABELS } from "../types";

interface ActionDialogProps {
  open: boolean;
  status: CommissionStatus;
  /** Rows that will be affected by the action. */
  items: Commission[];
  /** True when the action targets "all matching rows" (preview only). */
  allMatching: boolean;
  allMatchingCount?: number;
  isBusy: boolean;
  onClose: () => void;
  onApply: (options: { paidOffDate?: string; skipCancelledRemoved: boolean }) => void;
}

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const todayIso = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};

const ACTION_LABEL: Record<CommissionStatus, string> = {
  paid: "Mark as paid",
  unpaid: "Mark as unpaid",
  pending: "Mark as pending",
  hold: "Put on hold",
  cancelled: "Cancel commissions",
  removed: "Remove commissions",
};

/**
 * Confirmation dialog for status updates: summary grid, paid-off date picker
 * (paid only), skip-cancelled/removed checkbox, and a preview of affected rows.
 */
export function ActionDialog({
  open,
  status,
  items,
  allMatching,
  allMatchingCount,
  isBusy,
  onClose,
  onApply,
}: ActionDialogProps) {
  const [date, setDate] = useState(todayIso());
  const [skip, setSkip] = useState(true);

  useEffect(() => {
    if (open) {
      setDate(todayIso());
      setSkip(true);
    }
  }, [open, status]);

  const isPaid = status === "paid";

  const target = useMemo(() => {
    if (!isPaid || !skip) return items;
    return items.filter((r) => r.status !== "cancelled" && r.status !== "removed");
  }, [items, isPaid, skip]);

  const amount = target.reduce((s, r) => s + r.commissionAmount, 0);
  const users = new Set(target.map((r) => r.userId)).size;
  const skippedCount = items.length - target.length;
  const canApply = allMatching ? allMatchingCount !== 0 : target.length > 0;

  const applyLabel = allMatching
    ? `${ACTION_LABEL[status]} ${(allMatchingCount ?? 0).toLocaleString()} matching rows`
    : isPaid
      ? `Mark ${target.length} ${target.length === 1 ? "line" : "lines"} as paid`
      : `${ACTION_LABEL[status].split(" ")[0]} ${target.length} ${target.length === 1 ? "line" : "lines"}`;

  return (
    <Dialog open={open} onOpenChange={(next) => (!next ? onClose() : undefined)}>
      <DialogContent className="cmz-dialog" style={{ maxWidth: 480 }}>
        <DialogHeader className="d-head">
          <div>
            <DialogTitle>{ACTION_LABEL[status]}</DialogTitle>
            <DialogDescription>
              {isPaid
                ? "Sets the status to Paid and records the paid-off date."
                : `Sets the status to ${STATUS_LABELS[status]}${
                    status === "unpaid" || status === "pending"
                      ? " and clears the paid-off date"
                      : ""
                  }.`}
            </DialogDescription>
          </div>
        </DialogHeader>
        <div className="d-body">
          <div className="sumgrid">
            <div className="sumcell">
              <span>{allMatching ? "Matching rows" : "Commission lines"}</span>
              <b>{(allMatching ? allMatchingCount ?? 0 : target.length).toLocaleString()}</b>
            </div>
            <div className="sumcell">
              <span>Total amount</span>
              <b>{allMatching ? "—" : money(amount)}</b>
            </div>
            <div className="sumcell">
              <span>Users</span>
              <b>{allMatching ? "—" : users.toLocaleString()}</b>
            </div>
          </div>

          {isPaid && (
            <label className="field" htmlFor="commission-paid-date">
              <span className="lbl">Paid-off date</span>
              <input
                id="commission-paid-date"
                type="date"
                className="cmz-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
          )}

          <button className="opt callout" onClick={() => setSkip((s) => !s)}>
            <span className={`check${skip ? " on" : ""}`}>
              {skip ? <Check size={12} strokeWidth={3} /> : <Minus size={12} strokeWidth={3} />}
            </span>
            <span className="grow" style={{ whiteSpace: "normal" }}>
              {allMatching
                ? "Skip cancelled or removed rows"
                : `Skip ${skippedCount.toLocaleString()} cancelled or removed ${
                    skippedCount === 1 ? "line" : "lines"
                  }`}
            </span>
          </button>

          {!allMatching && target.length > 0 && (
            <div className="preview">
              {target.slice(0, 4).map((r) => (
                <div key={r.id}>
                  <span>
                    #{r.orderNumber} · {r.userName}
                  </span>
                  <span className="muted">{money(r.commissionAmount)}</span>
                </div>
              ))}
              {target.length > 4 && (
                <div>
                  <span className="muted">+ {(target.length - 4).toLocaleString()} more</span>
                </div>
              )}
            </div>
          )}

          {!allMatching && target.length === 0 && (
            <div className="callout">
              Nothing to update. Every selected line is cancelled or removed.
            </div>
          )}
        </div>
        <div className="d-foot">
          <button className="cmz-btn cmz-btn-outline" onClick={onClose} disabled={isBusy}>
            Cancel
          </button>
          <button
            className="cmz-btn cmz-btn-primary"
            disabled={!canApply || isBusy}
            onClick={() =>
              onApply({
                paidOffDate: isPaid ? new Date(`${date}T00:00:00`).toISOString() : undefined,
                skipCancelledRemoved: skip,
              })
            }
          >
            {isBusy ? "Working…" : applyLabel}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
