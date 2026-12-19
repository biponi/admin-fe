import { saveAs } from "file-saver";
import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import type { Commission } from "../../api/commission";
import type { ColumnDef } from "./columns";

const money = (n: number) =>
  n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const fmtDate = (iso: string | null | undefined, mode: "csv" | "pdf") => {
  if (!iso) return mode === "csv" ? "" : "-";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return mode === "csv" ? "" : "-";
  return mode === "csv"
    ? d.toISOString().slice(0, 10)
    : d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
};

const pctText = (row: Commission) =>
  row.commissionType === "percentage" ? `${row.commissionRate}%` : String(row.commissionRate);

const priceText = (row: Commission) => `Qty: ${row.quantity} x ${row.productPrice}`;

const cellText = (row: Commission, key: ColumnDef["key"], mode: "csv" | "pdf"): string => {
  switch (key) {
    case "order":
      return String(row.orderNumber ?? "");
    case "user":
      return row.userName ?? "";
    case "product":
      return row.productName ?? "";
    case "price":
      return priceText(row);
    case "pct":
      return pctText(row);
    case "amount":
      return Number(row.commissionAmount ?? 0).toFixed(2);
    case "status":
      return row.status ?? "";
    case "date":
      return fmtDate(row.createdAt, mode);
    case "paid":
      return fmtDate(row.paidOffDate, mode);
    default:
      return "";
  }
};

const csvEscape = (value: string) =>
  /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;

export function buildCsv(rows: Commission[], columns: ColumnDef[]): string {
  const lines = [
    columns.map((c) => csvEscape(c.label)).join(","),
    ...rows.map((row) =>
      columns.map((c) => csvEscape(cellText(row, c.key, "csv"))).join(","),
    ),
  ];
  return "\uFEFF" + lines.join("\r\n");
}

export function buildPdf(
  rows: Commission[],
  columns: ColumnDef[],
  notes: string[],
): ArrayBuffer {
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const total = rows.reduce((s, r) => s + (r.commissionAmount ?? 0), 0);

  doc.setFontSize(16);
  doc.setTextColor(24);
  doc.text("Commissions", 40, 42);
  doc.setFontSize(9);
  doc.setTextColor(110);
  const info = [
    `${rows.length.toLocaleString()} commission lines | total amount ${money(total)} | exported ${new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}`,
    ...notes,
  ];
  info.forEach((t, i) => doc.text(t, 40, 58 + i * 12, { maxWidth: 760 }));

  const amountIdx = columns.findIndex((c) => c.key === "amount");
  const foot =
    amountIdx >= 0
      ? [columns.map((c, i) => (i === 0 ? "Total" : i === amountIdx ? money(total) : ""))]
      : undefined;
  const columnStyles: Record<number, { halign: "right" }> = {};
  columns.forEach((c, i) => {
    if (c.align === "num") columnStyles[i] = { halign: "right" };
  });

  autoTable(doc, {
    startY: 58 + info.length * 12 + 8,
    head: [columns.map((c) => c.label)],
    body: rows.map((row) => columns.map((c) => cellText(row, c.key, "pdf"))),
    foot,
    showFoot: "lastPage",
    styles: { fontSize: 8, cellPadding: 4, textColor: [30, 30, 34], overflow: "ellipsize" },
    headStyles: { fillColor: [24, 24, 27], textColor: 255, fontStyle: "bold" },
    footStyles: { fillColor: [240, 240, 242], textColor: [24, 24, 27], fontStyle: "bold" },
    alternateRowStyles: { fillColor: [250, 250, 251] },
    columnStyles,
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
