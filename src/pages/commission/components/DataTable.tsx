import { BadgeCheck, Check, Minus, SearchX } from "lucide-react";
import type { Commission } from "../../../api/commission";
import type { FilterState, SortState } from "../types";
import { COMMISSION_COLUMNS, type ColumnDef } from "../columns";
import { TableHeaderCell } from "./TableHeaderCell";
import { StatusBadge } from "./StatusBadge";

interface SelectFacetOptions {
  users: Array<{ userId: string; userName: string; count: number }>;
  statusCounts: Record<string, number>;
}

interface DataTableProps {
  rows: Commission[];
  isLoading: boolean;
  visibleColumns: ColumnDef[];
  filters: FilterState;
  onFilterChange: (key: ColumnDef["key"], value: unknown) => void;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  facets?: SelectFacetOptions;
  dateAnchor?: string | null;
  isRowSelected: (id: string) => boolean;
  toggleRow: (id: string) => void;
  togglePageRows: (ids: string[]) => void;
  hasUpdatePermission: boolean;
  onMarkPaid: (row: Commission) => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const fmtDate = (iso: string | null) => {
  if (!iso) return null;
  const d = new Date(iso);
  if (isNaN(d.getTime())) return null;
  return d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Header tri-state checkbox (all page rows selected / some / none). */
function SelBox({
  on,
  mixed,
  onClick,
  label,
}: {
  on: boolean;
  mixed: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      className="check-btn"
      onClick={onClick}
      aria-label={label}
      aria-pressed={mixed ? "mixed" : on}
    >
      <span className={`check${on || mixed ? " on" : ""}`}>
        {mixed ? <Minus size={12} strokeWidth={3} /> : on && <Check size={12} strokeWidth={3} />}
      </span>
    </button>
  );
}

function CellValue({ row, column }: { row: Commission; column: ColumnDef }) {
  switch (column.key) {
    case "order":
      return <span className="mono">{row.orderNumber}</span>;
    case "user":
      return <>{row.userName}</>;
    case "product":
      return <span title={row.productName}>{row.productName}</span>;
    case "price":
      return (
        <span className="mono muted">
          Qty: {row.quantity} × {row.productPrice}
        </span>
      );
    case "pct":
      return (
        <>{row.commissionType === "percentage" ? `${row.commissionRate}%` : row.commissionRate}</>
      );
    case "amount":
      return <>{money(row.commissionAmount)}</>;
    case "status":
      return <StatusBadge status={row.status} />;
    case "date":
      return <>{fmtDate(row.createdAt) ?? <span className="muted">—</span>}</>;
    case "paid":
      return <>{fmtDate(row.paidOffDate) ?? <span className="muted">—</span>}</>;
    default:
      return null;
  }
}

export function DataTable({
  rows,
  isLoading,
  visibleColumns,
  filters,
  onFilterChange,
  sort,
  onSortChange,
  facets,
  dateAnchor,
  isRowSelected,
  toggleRow,
  togglePageRows,
  hasUpdatePermission,
  onMarkPaid,
  onReset,
  hasActiveFilters,
}: DataTableProps) {
  const pageIds = rows.map((r) => r.id);
  const pageAll = pageIds.length > 0 && pageIds.every((id) => isRowSelected(id));
  const pageSome = pageIds.some((id) => isRowSelected(id));

  return (
    <div className="tablewrap">
      <table>
        <thead>
          <tr>
            <th className="sel">
              <SelBox
                on={pageAll}
                mixed={!pageAll && pageSome}
                onClick={() => togglePageRows(pageIds)}
                label="Select all rows on this page"
              />
            </th>
            {visibleColumns.map((column) => (
              <TableHeaderCell
                key={column.key}
                column={column}
                filters={filters}
                onFilterChange={(value) => onFilterChange(column.key, value)}
                sort={sort}
                onSortChange={onSortChange}
                facets={facets}
                dateAnchor={dateAnchor}
              />
            ))}
            <th className="num" style={{ paddingRight: 12 }}>
              Action
            </th>
          </tr>
        </thead>
        <tbody>
          {isLoading &&
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`skeleton-${i}`}>
                <td className="sel" />
                {visibleColumns.map((column) => (
                  <td key={column.key}>
                    <span className="muted">…</span>
                  </td>
                ))}
                <td />
              </tr>
            ))}
          {!isLoading &&
            rows.map((row) => {
              const picked = isRowSelected(row.id);
              return (
                <tr key={row.id} className={picked ? "picked" : ""}>
                  <td className="sel">
                    <SelBox
                      on={picked}
                      mixed={false}
                      onClick={() => toggleRow(row.id)}
                      label={`Select order ${row.orderNumber}`}
                    />
                  </td>
                  {visibleColumns.map((column) => (
                    <td key={column.key} className={column.align ?? ""}>
                      <CellValue row={row} column={column} />
                    </td>
                  ))}
                  <td className="num">
                    {row.status === "paid" ? (
                      <span className="muted paidtxt">
                        <Check size={14} />
                        Paid
                      </span>
                    ) : hasUpdatePermission ? (
                      <button
                        className="cmz-btn cmz-btn-outline cmz-btn-sm"
                        onClick={() => onMarkPaid(row)}
                      >
                        <BadgeCheck size={14} />
                        Mark paid
                      </button>
                    ) : null}
                  </td>
                </tr>
              );
            })}
        </tbody>
      </table>
      {!isLoading && rows.length === 0 && (
        <div className="empty">
          <SearchX size={28} />
          <div>
            <b>No commissions match</b>
            <div>Try removing a filter or changing the search.</div>
          </div>
          {hasActiveFilters && (
            <button className="cmz-btn cmz-btn-outline cmz-btn-sm" onClick={onReset}>
              Reset filters
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export { COMMISSION_COLUMNS };
