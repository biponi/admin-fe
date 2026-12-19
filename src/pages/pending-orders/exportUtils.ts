import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { PendingOrder } from "../../api/pendingOrder";

export type SortKey = "order" | "customer" | "total" | "created";
export type SortState = { key: SortKey; dir: "asc" | "desc" } | null;

const sortValue = (row: PendingOrder, key: SortKey) => {
  switch (key) {
    case "order":
      return row.tempOrderNumber ?? "";
    case "customer":
      return row.customer?.name ?? "";
    case "total":
      return row.totalPrice ?? 0;
    case "created":
      return new Date(row.createdAt).getTime();
  }
};

export function sortPendingOrders(
  orders: PendingOrder[],
  sort: SortState,
): PendingOrder[] {
  if (!sort) return orders;
  const { key, dir } = sort;
  const sorted = [...orders].sort((a, b) => {
    const va = sortValue(a, key);
    const vb = sortValue(b, key);
    if (va < vb) return -1;
    if (va > vb) return 1;
    return 0;
  });
  return dir === "desc" ? sorted.reverse() : sorted;
}

export const SORT_LABELS: Record<SortKey, string> = {
  order: "Order ID",
  customer: "Customer",
  total: "Total",
  created: "Created",
};

export const SORT_OPTIONS: { key: SortKey; dir: "asc" | "desc"; label: string }[] = [
  { key: "created", dir: "desc", label: "Newest first" },
  { key: "created", dir: "asc", label: "Oldest first" },
  { key: "total", dir: "desc", label: "Total: high to low" },
  { key: "total", dir: "asc", label: "Total: low to high" },
  { key: "customer", dir: "asc", label: "Customer: A–Z" },
  { key: "customer", dir: "desc", label: "Customer: Z–A" },
  { key: "order", dir: "asc", label: "Order ID: A–Z" },
  { key: "order", dir: "desc", label: "Order ID: Z–A" },
];

export const sortChipText = (sort: SortState): string | null => {
  if (!sort) return null;
  const option = SORT_OPTIONS.find((o) => o.key === sort.key && o.dir === sort.dir);
  return option ? `Sorted by ${option.label}` : `Sorted by ${SORT_LABELS[sort.key]}`;
};

const fmtDate = (iso: string, mode: "csv" | "pdf") => {
  const d = new Date(iso);
  if (isNaN(d.getTime())) return "";
  return mode === "csv"
    ? d.toISOString().slice(0, 10)
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const csvEscape = (value: string) =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

const EXPORT_COLUMNS = [
  "Order",
  "Temp Ref",
  "Customer",
  "Phone",
  "Status",
  "Items",
  "Total",
  "PaymentID",
  "Created",
] as const;

const rowCells = (row: PendingOrder, mode: "csv" | "pdf"): string[] => [
  row.id,
  row.tempOrderNumber ?? "",
  row.customer?.name || "Unknown",
  row.customer?.phoneNumber ?? "",
  row.status,
  String(row.products?.length ?? 0),
  String(row.totalPrice ?? 0),
  row.paymentId || "",
  fmtDate(row.createdAt, mode),
];

export function buildPendingOrdersCsv(rows: PendingOrder[]): string {
  const lines = [
    EXPORT_COLUMNS.map(csvEscape).join(","),
    ...rows.map((row) => rowCells(row, "csv").map(csvEscape).join(",")),
  ];
  return "﻿" + lines.join("\r\n");
}

export function buildPendingOrdersPdf(
  rows: PendingOrder[],
  notes: string[],
): ArrayBuffer {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });

  doc.setFontSize(16);
  doc.setTextColor(24);
  doc.text("Pending Orders", 40, 42);
  doc.setFontSize(9);
  doc.setTextColor(110);
  const info = [
    `${rows.length.toLocaleString()} orders | exported ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
    ...notes,
  ];
  info.forEach((t, i) => doc.text(t, 40, 58 + i * 12, { maxWidth: 760 }));

  autoTable(doc, {
    startY: 58 + info.length * 12 + 8,
    head: [[...EXPORT_COLUMNS]],
    body: rows.map((row) => rowCells(row, "pdf")),
    styles: { fontSize: 8, cellPadding: 4, textColor: [30, 30, 34], overflow: "ellipsize" },
    headStyles: { fillColor: [24, 24, 27], textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [250, 250, 251] },
    margin: { left: 40, right: 40, bottom: 36 },
    didDrawPage: () => {
      doc.setFontSize(8);
      doc.setTextColor(120);
      doc.text(
        `Page ${doc.getNumberOfPages()}`,
        doc.internal.pageSize.getWidth() - 40,
        doc.internal.pageSize.getHeight() - 18,
        { align: "right" },
      );
    },
  });

  return doc.output("arraybuffer");
}

export const saveExport = (data: BlobPart, filename: string) =>
  saveAs(new Blob([data]), filename);
