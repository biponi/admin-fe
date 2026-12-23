import { useMemo, useState } from "react";
import { ArrowUpDown, ArrowUp, ArrowDown, Search, ChevronLeft, ChevronRight } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { Input } from "../../ui/input";
import { Button } from "../../ui/button";
import type { SheetArtifactPayload } from "./types";

const PAGE_SIZE = 15;

const alignClass = (align?: "left" | "center" | "right") =>
  align === "right" ? "text-right" : align === "center" ? "text-center" : "text-left";

/**
 * Sheet artifact renderer — client-side sortable/filterable/paginated table.
 * Operates only on the rows already in the payload (no wire-format change);
 * the server-side "load more" for truncated results is a separate, later
 * addition once the backend result cache is exposed via its own route.
 */
const ArtifactTable = ({ payload }: { payload: SheetArtifactPayload }) => {
  const [filter, setFilter] = useState("");
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [page, setPage] = useState(0);

  const filtered = useMemo(() => {
    if (!filter.trim()) return payload.rows;
    const needle = filter.trim().toLowerCase();
    return payload.rows.filter((row) =>
      payload.columns.some((col) => String(row[col.key] ?? "").toLowerCase().includes(needle))
    );
  }, [payload.rows, payload.columns, filter]);

  const sorted = useMemo(() => {
    if (!sortKey) return filtered;
    const dir = sortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      const av = a[sortKey];
      const bv = b[sortKey];
      if (av == null && bv == null) return 0;
      if (av == null) return 1;
      if (bv == null) return -1;
      if (typeof av === "number" && typeof bv === "number") return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  }, [filtered, sortKey, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const clampedPage = Math.min(page, totalPages - 1);
  const pageRows = sorted.slice(clampedPage * PAGE_SIZE, clampedPage * PAGE_SIZE + PAGE_SIZE);

  if (!payload?.columns?.length) {
    return <p className='py-6 text-center text-sm text-muted-foreground'>No table data available</p>;
  }

  const totalRows = payload.totalRows;
  const serverTruncated = totalRows != null && totalRows > payload.rows.length;

  const toggleSort = (key: string) => {
    setPage(0);
    if (sortKey !== key) {
      setSortKey(key);
      setSortDir("asc");
    } else if (sortDir === "asc") {
      setSortDir("desc");
    } else {
      setSortKey(null);
    }
  };

  return (
    <div className='rounded-md border'>
      {payload.rows.length > 5 && (
        <div className='flex items-center gap-2 border-b px-2 py-1.5'>
          <Search className='size-3.5 shrink-0 text-muted-foreground' />
          <Input
            value={filter}
            onChange={(e) => {
              setFilter(e.target.value);
              setPage(0);
            }}
            placeholder='Filter rows…'
            className='h-7 border-0 px-0 text-xs shadow-none focus-visible:ring-0'
          />
        </div>
      )}
      <div className='max-h-[60vh] overflow-auto'>
        <Table>
          <TableHeader className='sticky top-0 z-10 bg-muted'>
            <TableRow>
              {payload.columns.map((col) => (
                <TableHead key={col.key} className={alignClass(col.align)}>
                  <button
                    type='button'
                    onClick={() => toggleSort(col.key)}
                    className={`inline-flex items-center gap-1 hover:text-foreground ${
                      col.align === "right" ? "flex-row-reverse" : ""
                    }`}>
                    {col.label}
                    {sortKey === col.key ? (
                      sortDir === "asc" ? (
                        <ArrowUp className='size-3' />
                      ) : (
                        <ArrowDown className='size-3' />
                      )
                    ) : (
                      <ArrowUpDown className='size-3 opacity-30' />
                    )}
                  </button>
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {pageRows.length === 0 && (
              <TableRow>
                <TableCell colSpan={payload.columns.length} className='text-center text-muted-foreground'>
                  {filter ? "No rows match your filter" : "No rows"}
                </TableCell>
              </TableRow>
            )}
            {pageRows.map((row, i) => (
              <TableRow key={i}>
                {payload.columns.map((col) => {
                  const value = row[col.key];
                  return (
                    <TableCell key={col.key} className={col.align === "right" ? "text-right tabular-nums" : alignClass(col.align)}>
                      {value == null ? "—" : typeof value === "number" ? value.toLocaleString() : String(value)}
                    </TableCell>
                  );
                })}
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
      {(totalPages > 1 || serverTruncated) && (
        <div className='flex items-center justify-between gap-2 border-t px-3 py-1.5 text-xs text-muted-foreground'>
          <span>
            {filter ? `${sorted.length.toLocaleString()} of ${payload.rows.length.toLocaleString()} rows` : `${payload.rows.length.toLocaleString()} rows`}
            {serverTruncated && ` (of ${totalRows!.toLocaleString()} total — ask for a narrower filter or export the full report)`}
          </span>
          {totalPages > 1 && (
            <div className='flex items-center gap-1'>
              <Button
                variant='ghost'
                size='icon'
                className='size-6'
                disabled={clampedPage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}>
                <ChevronLeft className='size-3.5' />
              </Button>
              <span className='tabular-nums'>
                {clampedPage + 1} / {totalPages}
              </span>
              <Button
                variant='ghost'
                size='icon'
                className='size-6'
                disabled={clampedPage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}>
                <ChevronRight className='size-3.5' />
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ArtifactTable;
