import type { CommissionStatus } from "../types";
import { STATUS_LABELS } from "../types";

interface StatusBadgeProps {
  status: CommissionStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  return (
    <span className={`badge b-${status} ${className ?? ""}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
