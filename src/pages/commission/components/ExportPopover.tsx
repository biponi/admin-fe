import { useState } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../../components/ui/popover";
import type { Commission, CommissionTableQueryParams } from "../../../api/commission";
import { getCommissionExportRows } from "../../../api/commission";
import type { ColumnDef } from "../columns";
import { buildCsv, buildPdf, saveExport } from "../exportUtils";

interface ExportPopoverProps {
  /** Ids of explicitly selected rows (ids selection mode); null when none. */
  selectedIds: string[] | null;
  /** Deselected row ids while in all-matching mode. */
  excludedIds: string[];
  selectedCount: number;
  filteredCount: number;
  visibleColumns: ColumnDef[];
  filterParams: Omit<
    CommissionTableQueryParams,
    "page" | "limit" | "sortBy" | "sortOrder" | "includeFacets"
  >;
  /** Active-filter chip notes for the PDF header. */
  notes: string[];
  todayIso: string;
}

/**
 * Export CSV/PDF of the selected rows (or the whole filtered set, capped at
 * 10k server-side) using only the visible columns — reference behavior.
 */
export function ExportPopover({
  selectedIds,
  excludedIds,
  selectedCount,
  filteredCount,
  visibleColumns,
  filterParams,
  notes,
  todayIso,
}: ExportPopoverProps) {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<"csv" | "pdf" | null>(null);
  const close = () => setOpen(false);

  const doExport = async (kind: "csv" | "pdf") => {
    setBusy(kind);
    try {
      const params: Parameters<typeof getCommissionExportRows>[0] = {
        ...filterParams,
        format: "json",
      };
      if (selectedIds && selectedIds.length > 0) {
        params.ids = selectedIds.slice(0, 10000).join(",");
      } else if (excludedIds.length > 0) {
        params.excludeIds = excludedIds.slice(0, 10000).join(",");
      }

      const result = await getCommissionExportRows(params);
      if (!result.success || !result.data) {
        toast.error(result.error || "Export failed");
        return;
      }
      const rows: Commission[] = result.data.rows;
      if (rows.length === 0) {
        toast.warning("No rows to export");
        return;
      }
      if (result.data.truncated) {
        toast.warning("Export capped at 10,000 rows — narrow the filters for more");
      }
      if (kind === "csv") {
        saveExport(
          new Blob([buildCsv(rows, visibleColumns)], { type: "text/csv;charset=utf-8" }),
          `commissions-${todayIso}.csv`,
        );
      } else {
        const data = buildPdf(rows, visibleColumns, notes);
        saveExport(data, `commissions-${todayIso}.pdf`);
      }
      toast.success(`Saved ${rows.length.toLocaleString()} rows as ${kind.toUpperCase()}`);
      close();
    } catch (error: any) {
      toast.error(error?.message || "Export failed");
    } finally {
      setBusy(null);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button className="cmz-btn cmz-btn-outline" disabled={busy !== null}>
          <Download size={16} />
          <span className="cmz-hide-sm">{busy ? "Exporting…" : "Export"}</span>
        </button>
      </PopoverTrigger>
      <PopoverContent
        className="cmz-pop p-0"
        align="end"
        sideOffset={6}
        style={{ width: 250 }}
      >
        <div className="sec" style={{ gap: 2 }}>
          <span className="lbl" style={{ padding: "0 8px 4px" }}>
            {selectedCount > 0
              ? `${selectedCount.toLocaleString()} selected ${selectedCount === 1 ? "line" : "lines"}`
              : `${filteredCount.toLocaleString()} matching ${filteredCount === 1 ? "line" : "lines"}`}
            , visible columns
          </span>
          <button className="opt" onClick={() => void doExport("csv")}>
            <FileSpreadsheet size={15} />
            <span className="grow">Export as CSV</span>
          </button>
          <button className="opt" onClick={() => void doExport("pdf")}>
            <FileText size={15} />
            <span className="grow">Export as PDF</span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
