import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import { PAGE_SIZE_OPTIONS } from "../types";

interface PagerProps {
  page: number;
  totalPages: number;
  pageSize: number;
  totalItems: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
}

export function Pager({
  page,
  totalPages,
  pageSize,
  totalItems,
  onPageChange,
  onPageSizeChange,
}: PagerProps) {
  const from = totalItems === 0 ? 0 : page * pageSize + 1;
  const to = Math.min(totalItems, (page + 1) * pageSize);

  return (
    <div className="pager">
      <span>
        {totalItems
          ? `${from.toLocaleString()}–${to.toLocaleString()} of ${totalItems.toLocaleString()} rows`
          : "0 rows"}
      </span>
      <div className="grp">
        <label htmlFor="commission-page-size">Rows per page</label>
        <select
          id="commission-page-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {PAGE_SIZE_OPTIONS.map((size) => (
            <option key={size} value={size}>
              {size}
            </option>
          ))}
        </select>
        <span style={{ minWidth: 84, textAlign: "center" }}>
          Page {page + 1} of {totalPages}
        </span>
        <button
          className="cmz-btn cmz-btn-outline"
          disabled={page === 0}
          onClick={() => onPageChange(0)}
          aria-label="First page"
        >
          <ChevronsLeft size={16} />
        </button>
        <button
          className="cmz-btn cmz-btn-outline"
          disabled={page === 0}
          onClick={() => onPageChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft size={16} />
        </button>
        <button
          className="cmz-btn cmz-btn-outline"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight size={16} />
        </button>
        <button
          className="cmz-btn cmz-btn-outline"
          disabled={page >= totalPages - 1}
          onClick={() => onPageChange(totalPages - 1)}
          aria-label="Last page"
        >
          <ChevronsRight size={16} />
        </button>
      </div>
    </div>
  );
}
