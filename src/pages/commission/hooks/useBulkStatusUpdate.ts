import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  bulkUpdateCommissionStatus,
  bulkUpdateCommissionStatusDirect,
  bulkUpdateCommissionStatusByFilter,
  getBulkOperationStatus,
  getBulkOperationStatusByType,
  updateCommissionStatusWithDate,
  type CommissionStatus,
} from "../../../api/commission";
import type { Commission } from "../../../api/commission";

/** Max ids per direct (sync) update — matches the backend limit. */
const DIRECT_LIMIT = 10;
/** Max ids per queued id-based update — matches the backend limit. */
const QUEUED_ID_LIMIT = 1000;
const POLL_INTERVAL_MS = 1500;

export interface AffectedRow {
  id: string;
  label: string;
  amount: number;
}

interface UndoSnapshot {
  id: string;
  status: Commission["status"];
  paidOffDate: string | null;
}

interface BulkDispatchArgs {
  status: CommissionStatus;
  /** Selected ids — omitted for filter-based ("all matching rows") updates. */
  ids?: string[];
  /** Pre-computed affected rows for the ActionDialog preview (id path only). */
  rows?: Commission[];
  paidOffDate?: string;
  notes?: string;
  /** Filter-based path: current filter params (serialized, no pagination). */
  filter?: Record<string, unknown>;
  /** Filter-based path: deselected row ids. */
  excludedIds?: string[];
  /** Filter-based path: statuses to skip (e.g. cancelled/removed). */
  excludeStatuses?: string[];
  /** True only when the filter is empty AND the user confirmed "everything". */
  confirmAll?: boolean;
}

export interface UseBulkStatusUpdateResult {
  isBusy: boolean;
  dispatch: (args: BulkDispatchArgs) => Promise<boolean>;
}

/**
 * Dispatches commission status updates through the right backend path:
 *  - ≤10 ids          → bulk-status-direct (sync) + undo toast
 *  - 11–1000 ids      → bulk-status (Bull queue) + polling toast
 *  - filter-based     → bulk-status-by-filter + polling toast
 */
export function useBulkStatusUpdate(
  onSuccess: () => void,
): UseBulkStatusUpdateResult {
  const [isBusy, setIsBusy] = useState(false);
  const pollTimer = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(
    () => () => {
      if (pollTimer.current) clearInterval(pollTimer.current);
    },
    [],
  );

  const pollJob = useCallback(
    (jobId: string, queueType: "commission-ids" | "commission-filter", verb: string) => {
      const startedAt = Date.now();
      pollTimer.current = setInterval(async () => {
        const result =
          queueType === "commission-filter"
            ? await getBulkOperationStatusByType(jobId, "commission-filter")
            : await getBulkOperationStatus(jobId);
        const state = result.data?.status;
        if (state === "completed") {
          if (pollTimer.current) clearInterval(pollTimer.current);
          pollTimer.current = null;
          toast.success(`Bulk update completed — commissions ${verb}`);
          onSuccess();
        } else if (state === "failed") {
          if (pollTimer.current) clearInterval(pollTimer.current);
          pollTimer.current = null;
          toast.error(result.error || "Bulk update failed");
          onSuccess();
        } else if (Date.now() - startedAt > 120000) {
          if (pollTimer.current) clearInterval(pollTimer.current);
          pollTimer.current = null;
          toast.warning("Bulk update is still processing — check back later");
          onSuccess();
        }
      }, POLL_INTERVAL_MS);
    },
    [onSuccess],
  );

  const undoByIds = useCallback(async (snapshot: UndoSnapshot[]) => {
    const results = await Promise.all(
      snapshot.map((row) =>
        updateCommissionStatusWithDate(row.id, row.status, {
          paidOffDate: row.paidOffDate,
        }),
      ),
    );
    const failed = results.filter((r) => !r.success).length;
    if (failed > 0) {
      toast.error(`Undo failed for ${failed} row(s)`);
    } else {
      toast.success(`Undone — ${snapshot.length} row(s) restored`);
    }
    onSuccess();
  }, [onSuccess]);

  const dispatch = useCallback(
    async (args: BulkDispatchArgs): Promise<boolean> => {
      const {
        status,
        ids,
        rows = [],
        paidOffDate,
        notes,
        filter,
        excludedIds = [],
        excludeStatuses = [],
        confirmAll,
      } = args;
      const verb =
        status === "paid"
          ? "marked as paid"
          : status === "cancelled"
            ? "cancelled"
            : status === "removed"
              ? "removed"
              : `marked as ${status}`;

      setIsBusy(true);
      try {
        // ── filter-based ("all matching rows") ────────────────────────────
        if (!ids) {
          if (!filter) return false;
          const filterWithExclusions: Record<string, unknown> = {
            ...filter,
          };
          if (excludeStatuses.length > 0)
            filterWithExclusions.excludeStatuses = excludeStatuses.join(",");
          if (excludedIds.length > 0)
            filterWithExclusions.excludeIds = excludedIds.join(",");

          const isEmptyFilter = Object.keys(filter).length === 0;
          const result = await bulkUpdateCommissionStatusByFilter({
            filter: filterWithExclusions as never,
            status,
            notes,
            paidOffDate,
            confirmAll: isEmptyFilter ? confirmAll : undefined,
          });
          if (!result.success || !result.data) {
            toast.error(result.error || "Failed to queue bulk update");
            return false;
          }
          toast.info(
            `Queued ${result.data.matchedCount.toLocaleString()} commission(s) to be ${verb}`,
          );
          pollJob(String(result.data.jobId), "commission-filter", verb);
          return true;
        }

        // ── id-based ─────────────────────────────────────────────────────
        if (ids.length === 0) return false;
        if (ids.length > QUEUED_ID_LIMIT) {
          toast.error(
            "Too many rows selected — use 'All matching rows' from the Bulk actions menu instead.",
          );
          return false;
        }

        const request = {
          commissionIds: ids,
          status,
          notes,
          paidOffDate,
        };

        if (ids.length <= DIRECT_LIMIT) {
          // Snapshot for undo (only possible for rows we can see).
          const snapshot: UndoSnapshot[] = rows
            .filter((row) => ids.includes(row.id))
            .map((row) => ({
              id: row.id,
              status: row.status,
              paidOffDate: row.paidOffDate,
            }));

          const result = await bulkUpdateCommissionStatusDirect(request);
          if (!result.success) {
            toast.error(result.error || "Failed to update status");
            return false;
          }
          toast.success(`${ids.length} commission(s) ${verb}`, {
            action:
              snapshot.length > 0
                ? {
                    label: "Undo",
                    onClick: () => void undoByIds(snapshot),
                  }
                : undefined,
          });
          onSuccess();
          return true;
        }

        const result = await bulkUpdateCommissionStatus(request);
        if (!result.success || !result.data) {
          toast.error(result.error || "Failed to queue bulk update");
          return false;
        }
        toast.info(`Queued ${ids.length} commission(s) to be ${verb}`);
        pollJob(String(result.data.jobId), "commission-ids", verb);
        return true;
      } finally {
        setIsBusy(false);
      }
    },
    [onSuccess, pollJob, undoByIds],
  );

  return { isBusy, dispatch };
}
