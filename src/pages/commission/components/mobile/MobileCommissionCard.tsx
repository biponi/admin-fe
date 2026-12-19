import { BadgeCheck, Check } from "lucide-react";
import type { Commission } from "../../../../api/commission";
import { StatusBadge } from "../StatusBadge";

interface MobileCommissionCardProps {
  row: Commission;
  isSelected: boolean;
  onToggle: () => void;
  hasUpdatePermission: boolean;
  onMarkPaid: (row: Commission) => void;
}

const fmtDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** One commission line as an app-style card (mobile). */
export function MobileCommissionCard({
  row,
  isSelected,
  onToggle,
  hasUpdatePermission,
  onMarkPaid,
}: MobileCommissionCardProps) {
  const pct =
    row.commissionType === "percentage" ? `${row.commissionRate}%` : row.commissionRate;

  return (
    <div
      className={`rounded-2xl border p-3.5 transition-colors ${
        isSelected ? "border-zinc-900 bg-zinc-50" : "border-zinc-200 bg-white"
      }`}
    >
      <div className="flex items-start gap-3">
        <button
          onClick={onToggle}
          aria-label={isSelected ? "Deselect row" : "Select row"}
          aria-pressed={isSelected}
          className={`mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border ${
            isSelected ? "border-zinc-900 bg-zinc-900 text-white" : "border-zinc-300 bg-white"
          }`}
        >
          {isSelected && <Check size={13} strokeWidth={3} />}
        </button>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[12px] text-zinc-400">#{row.orderNumber}</span>
            <StatusBadge status={row.status} />
          </div>
          <p className="mt-0.5 truncate text-[15px] font-semibold text-zinc-900">
            {row.userName}
          </p>
          <p className="truncate text-[13px] text-zinc-500">{row.productName}</p>

          <div className="mt-2.5 grid grid-cols-3 gap-2 rounded-xl bg-zinc-50 px-3 py-2">
            <div>
              <p className="text-[10px] uppercase tracking-wide text-zinc-400">Price</p>
              <p className="font-mono text-[12.5px] text-zinc-700">
                {row.quantity}×{row.productPrice}
              </p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-zinc-400">Rate</p>
              <p className="font-mono text-[12.5px] text-zinc-700">{pct}</p>
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-wide text-zinc-400">Amount</p>
              <p className="font-mono text-[13px] font-semibold text-zinc-900">
                {money(row.commissionAmount)}
              </p>
            </div>
          </div>

          <div className="mt-2.5 flex items-center justify-between gap-2">
            <p className="min-w-0 truncate text-[12px] text-zinc-400">
              {fmtDate(row.createdAt) ?? "—"}
              {row.paidOffDate ? ` · Paid ${fmtDate(row.paidOffDate)}` : ""}
            </p>
            {row.status === "paid" ? (
              <span className="flex shrink-0 items-center gap-1 whitespace-nowrap text-[12px] font-medium text-zinc-400">
                <Check size={13} />
                Paid
              </span>
            ) : hasUpdatePermission ? (
              <button
                onClick={() => onMarkPaid(row)}
                className="flex h-8 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border border-zinc-200 bg-white px-2.5 text-[12px] font-medium text-zinc-700 active:bg-zinc-50"
              >
                <BadgeCheck size={13} />
                Mark paid
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
