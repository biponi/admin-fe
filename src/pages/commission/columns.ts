import type { ColumnKey, ColumnType, FilterState, SortState } from "./types";

export interface ColumnDef {
  key: ColumnKey;
  label: string;
  type: ColumnType;
  align?: "num";
  /** Backend sortBy field (whitelisted server-side). */
  sortKey: string;
}

/**
 * Column order matches the approved design: Percentage sits before Amount.
 */
export const COMMISSION_COLUMNS: ColumnDef[] = [
  { key: "order", label: "Order", type: "number", align: "num", sortKey: "orderNumber" },
  { key: "user", label: "User", type: "select", sortKey: "userName" },
  { key: "product", label: "Product", type: "text", sortKey: "productName" },
  { key: "price", label: "Price", type: "number", align: "num", sortKey: "totalPrice" },
  { key: "pct", label: "Percentage", type: "number", align: "num", sortKey: "commissionRate" },
  { key: "amount", label: "Amount", type: "number", align: "num", sortKey: "commissionAmount" },
  { key: "status", label: "Status", type: "select", sortKey: "status" },
  { key: "date", label: "Date", type: "date", sortKey: "createdAt" },
  { key: "paid", label: "Paid Off Date", type: "date", sortKey: "paidOffDate" },
];

export const SORT_LABELS: Record<ColumnType, [string, string]> = {
  number: ["Low to high", "High to low"],
  text: ["A to Z", "Z to A"],
  select: ["A to Z", "Z to A"],
  date: ["Oldest first", "Newest first"],
};

export const columnByKey = (key: ColumnKey) =>
  COMMISSION_COLUMNS.find((c) => c.key === key)!;

/** Whether a column has an active filter (mirrors backend param presence). */
export const isColumnFilterActive = (
  col: ColumnDef,
  filters: FilterState,
): boolean => {
  switch (col.key) {
    case "user":
      return filters.users.length > 0;
    case "status":
      return filters.statuses.length > 0;
    case "product":
      return filters.product.trim().length > 0;
    case "date":
      return !!(filters.date.from || filters.date.to);
    case "paid":
      return !!(filters.paid.from || filters.paid.to);
    default: {
      const range =
        col.key === "order"
          ? filters.order
          : col.key === "price"
            ? filters.price
            : col.key === "pct"
              ? filters.pct
              : filters.amount;
      return !!(range.min || range.max);
    }
  }
};

/** Human-readable chip label for an active column filter. */
export const columnFilterChipText = (
  col: ColumnDef,
  filters: FilterState,
  userNameById?: Map<string, string>,
): string => {
  switch (col.key) {
    case "user": {
      const names = filters.users.map((id) => userNameById?.get(id) ?? id);
      return `User: ${names.join(", ")}`;
    }
    case "status":
      return `Status: ${filters.statuses.join(", ")}`;
    case "product":
      return `Product: "${filters.product.trim()}"`;
    case "date":
      return `Date: ${filters.date.from ?? "…"} – ${filters.date.to ?? "…"}`;
    case "paid":
      return `Paid Off Date: ${filters.paid.from ?? "…"} – ${filters.paid.to ?? "…"}`;
    default: {
      const range =
        col.key === "order"
          ? filters.order
          : col.key === "price"
            ? filters.price
            : col.key === "pct"
              ? filters.pct
              : filters.amount;
      const hasMin = range.min !== "" && range.min != null;
      const hasMax = range.max !== "" && range.max != null;
      return `${col.label}: ${hasMin && hasMax ? `${range.min} – ${range.max}` : hasMin ? `≥ ${range.min}` : `≤ ${range.max}`}`;
    }
  }
};

export const sortChipText = (sort: SortState): string | null => {
  if (!sort.key || !sort.dir) return null;
  const label = columnByKey(sort.key).label;
  const dir =
    sort.dir === "asc"
      ? SORT_LABELS[columnByKey(sort.key).type][0]
      : SORT_LABELS[columnByKey(sort.key).type][1];
  return `Sorted by ${label}, ${dir}`;
};
