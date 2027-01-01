import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  Download,
  FileSpreadsheet,
  FileText,
  Hourglass,
  RefreshCw,
  RotateCcw,
  ShoppingBag,
  X,
} from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import { cn } from "../../lib/utils";
import { claude } from "../../lib/claude";
import { PageHeader } from "../../components/PageHeader";
import {
  getPendingOrders,
  type PendingOrder,
  type PendingOrderStatus,
} from "../../api/pendingOrder";
import PendingOrderTable from "./PendingOrderTable";
import MobilePendingOrderList from "./MobilePendingOrderList";
import { TablePagination } from "../bkash-transactions/TransactionTable";
import {
  buildPendingOrdersCsv,
  buildPendingOrdersPdf,
  saveExport,
  sortChipText,
  sortPendingOrders,
  type SortState,
} from "./exportUtils";

const PAGE_SIZE = 20;
const EXPORT_LIMIT = 2000;

const STATUS_FILTERS: { value: PendingOrderStatus | "all"; label: string }[] = [
  { value: "all", label: "All statuses" },
  { value: "awaiting_payment", label: "Awaiting payment" },
  { value: "converted", label: "Converted" },
  { value: "cancelled", label: "Cancelled" },
  { value: "payment_failed", label: "Payment failed" },
  { value: "product_unavailable", label: "Product unavailable" },
];

const todayIso = () => new Date().toISOString().slice(0, 10);

/** Claude-themed stat tile (ink value, accent icon tile) */
const StatTile = ({
  label,
  value,
  icon,
  tone = "neutral",
  sub,
}: {
  label: string;
  value: number | string;
  icon: ReactNode;
  tone?: "good" | "bad" | "neutral";
  sub?: string;
}) => (
  <div
    className={cn(
      claude.card,
      "px-4 py-4 flex items-center gap-3 hover:border-[#D8D3C8] hover:dark:border-[#333333] transition-colors",
    )}>
    <div
      className={cn(
        claude.iconTile,
        "shrink-0 border-0",
        tone === "good" && "bg-[#EBF7EE] dark:bg-[#0F2A1A] text-[#1A7F37] dark:text-[#4ADE80]",
        tone === "bad" && "bg-[#FBEFF3] dark:bg-[#2A1016] text-[#B3365B] dark:text-[#FB7185]",
      )}>
      {icon}
    </div>
    <div className='min-w-0'>
      <p className='text-xl font-semibold text-[#141413] dark:text-[#FAFAFA] leading-none tabular-nums truncate'>
        {value}
      </p>
      <p className='text-xs text-[#8A877D] dark:text-[#808080] mt-1 truncate'>{label}</p>
      {sub ? <p className='text-[10px] text-[#8A877D] dark:text-[#808080] truncate'>{sub}</p> : null}
    </div>
  </div>
);

/** Pending order list — pre-payment orders with live/TTL + history statuses */
const PendingOrdersPage = () => {
  const [orders, setOrders] = useState<PendingOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [liveCount, setLiveCount] = useState(0);
  const [status, setStatus] = useState<PendingOrderStatus | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sort, setSort] = useState<SortState>(null);
  const [exporting, setExporting] = useState<"csv" | "pdf" | null>(null);

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    const result = await getPendingOrders({
      page: page + 1, // backend is 1-based
      limit: PAGE_SIZE,
      status,
      search: debouncedSearch || undefined,
    });
    if (result.success && result.data) {
      setOrders(result.data.pendingOrders);
      setTotalPages(result.data.pagination.totalPages || 1);
      setTotal(result.data.pagination.total);
      if (status === "awaiting_payment") {
        setLiveCount(result.data.pagination.total);
      }
    } else {
      toast.error(result.error || "Failed to load pending orders");
    }
    setLoading(false);
  }, [page, status, debouncedSearch]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Keep the "Awaiting" stat fresh even while viewing a different status filter.
  useEffect(() => {
    if (status === "awaiting_payment") return;
    getPendingOrders({ page: 1, limit: 1, status: "awaiting_payment" }).then((result) => {
      if (result.success && result.data) setLiveCount(result.data.pagination.total);
    });
  }, [status]);

  // Debounced search; any filter change resets pagination
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  useEffect(() => {
    setPage(0);
  }, [status, debouncedSearch]);

  const displayOrders = useMemo(() => sortPendingOrders(orders, sort), [orders, sort]);

  const hasActiveFilters = status !== "all" || !!searchQuery.trim() || !!sort;

  const resetFilters = () => {
    setStatus("all");
    setSearchQuery("");
    setSort(null);
  };

  const handleExport = async (format: "csv" | "pdf") => {
    setExporting(format);
    try {
      const result = await getPendingOrders({
        page: 1,
        limit: EXPORT_LIMIT,
        status,
        search: debouncedSearch || undefined,
      });
      if (!result.success || !result.data) {
        toast.error(result.error || "Export failed");
        return;
      }
      const rows = sortPendingOrders(result.data.pendingOrders, sort);
      if (rows.length === 0) {
        toast.warning("No rows to export");
        return;
      }
      if (result.data.pagination.total > EXPORT_LIMIT) {
        toast.warning(`Export capped at ${EXPORT_LIMIT.toLocaleString()} rows — narrow the filters for more`);
      }
      const notes: string[] = [];
      if (status !== "all") notes.push(`Status filter: ${STATUS_FILTERS.find((f) => f.value === status)?.label}`);
      if (debouncedSearch) notes.push(`Search: "${debouncedSearch}"`);

      if (format === "csv") {
        saveExport(
          new Blob([buildPendingOrdersCsv(rows)], { type: "text/csv;charset=utf-8" }),
          `pending-orders-${status}-${todayIso()}.csv`,
        );
      } else {
        saveExport(buildPendingOrdersPdf(rows, notes), `pending-orders-${status}-${todayIso()}.pdf`);
      }
      toast.success(`Saved ${rows.length.toLocaleString()} rows as ${format.toUpperCase()}`);
    } catch (error: any) {
      toast.error(error?.message || "Export failed");
    } finally {
      setExporting(null);
    }
  };

  const sortText = sortChipText(sort);
  const statusLabel = STATUS_FILTERS.find((f) => f.value === status)?.label;

  return (
    <div className='w-full mx-auto px-4 py-5 space-y-4 md:container'>
      <PageHeader
        icon={<ShoppingBag className='w-5 h-5 text-white' />}
        title='Pending Orders'
        subtitle='Pre-payment orders awaiting bKash checkout completion'
        count={<span className='text-[13px] text-[#8A877D] dark:text-[#808080]'>{total} orders</span>}
        actions={
          <Button
            size='sm'
            onClick={fetchOrders}
            className={cn(claude.btnPrimary, "h-8 gap-1.5")}>
            <RefreshCw className='w-3.5 h-3.5' />
            Refresh
          </Button>
        }
      />

      {/* Desktop toolbar + table */}
      <div className='hidden md:block space-y-3'>
        <div className='grid grid-cols-2 lg:grid-cols-4 gap-3'>
          <StatTile
            label='Awaiting payment'
            value={liveCount ?? "—"}
            tone='neutral'
            icon={<Hourglass className='h-4 w-4' />}
            sub='Live unpaid sessions'
          />
          <StatTile
            label='Shown'
            value={total}
            icon={<ShoppingBag className='h-4 w-4' />}
            sub='Current filter result'
          />
        </div>

        <p className='text-[11px] text-[#8A877D] dark:text-[#808080]'>
          Orders awaiting payment are auto-deleted ~8 minutes after creation
          (TTL). Terminal statuses — converted, cancelled, payment failed — are
          kept permanently as history.
        </p>

        <div className='flex flex-col sm:flex-row items-stretch sm:items-center gap-2'>
          <Select
            value={status}
            onValueChange={(value) =>
              setStatus(value as PendingOrderStatus | "all")
            }>
            <SelectTrigger className={cn(claude.input, "h-8 sm:w-48 justify-between")}>
              <SelectValue placeholder='Status' />
            </SelectTrigger>
            <SelectContent>
              {STATUS_FILTERS.map((filter) => (
                <SelectItem key={filter.value} value={filter.value}>
                  {filter.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className='relative sm:w-80'>
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder='Search order id, temp ref, paymentID, customer…'
              className={cn(claude.input, "h-8 pr-7 w-full")}
            />
            {searchQuery && (
              <button
                aria-label='Clear search'
                onClick={() => setSearchQuery("")}
                className='absolute right-2 top-1/2 -translate-y-1/2 text-[#8A877D] dark:text-[#808080] hover:text-[#141413] hover:dark:text-[#FAFAFA]'>
                <X className='h-3.5 w-3.5' />
              </button>
            )}
          </div>

          <span className='flex-1' />

          <Popover>
            <PopoverTrigger asChild>
              <Button
                size='sm'
                variant='outline'
                disabled={exporting !== null}
                className={cn(claude.btnOutline, "h-8 gap-1.5")}>
                <Download className='h-3.5 w-3.5' />
                {exporting ? "Exporting…" : "Export"}
              </Button>
            </PopoverTrigger>
            <PopoverContent align='end' className={cn(claude.card, "w-48 p-1")}>
              <button
                onClick={() => handleExport("csv")}
                className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-[12px] text-[#141413] dark:text-[#FAFAFA] hover:bg-[#F5F1EA] hover:dark:bg-[#262626]'>
                <FileSpreadsheet className='h-3.5 w-3.5' />
                Export as CSV
              </button>
              <button
                onClick={() => handleExport("pdf")}
                className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-[12px] text-[#141413] dark:text-[#FAFAFA] hover:bg-[#F5F1EA] hover:dark:bg-[#262626]'>
                <FileText className='h-3.5 w-3.5' />
                Export as PDF
              </button>
            </PopoverContent>
          </Popover>

          <Button
            size='sm'
            variant='outline'
            disabled={!hasActiveFilters}
            onClick={resetFilters}
            title='Clear search, status and sorting'
            className={cn(claude.btnOutline, "h-8 gap-1.5")}>
            <RotateCcw className='h-3.5 w-3.5' />
            Reset
          </Button>
        </div>

        {(status !== "all" || searchQuery.trim() || sortText) && (
          <div className='flex flex-wrap items-center gap-1.5'>
            {status !== "all" && statusLabel && (
              <span className='flex items-center gap-1 rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
                Status: {statusLabel}
                <button
                  onClick={() => setStatus("all")}
                  className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                  <X className='h-2.5 w-2.5' />
                </button>
              </span>
            )}
            {searchQuery.trim() && (
              <span className='flex items-center gap-1 rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
                Search: "{searchQuery.trim()}"
                <button
                  onClick={() => setSearchQuery("")}
                  className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                  <X className='h-2.5 w-2.5' />
                </button>
              </span>
            )}
            {sortText && (
              <span className='flex items-center gap-1 rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
                {sortText}
                <button
                  onClick={() => setSort(null)}
                  className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                  <X className='h-2.5 w-2.5' />
                </button>
              </span>
            )}
          </div>
        )}

        <div className={cn(claude.card, "overflow-hidden")}>
          <PendingOrderTable
            orders={displayOrders}
            loading={loading}
            sort={sort}
            onSortChange={setSort}
          />
          <TablePagination page={page} totalPages={totalPages} onChange={setPage} />
        </div>
      </div>

      {/* Mobile card list */}
      <div className='md:hidden'>
        <MobilePendingOrderList
          orders={displayOrders}
          loading={loading}
          total={total}
          liveCount={liveCount}
          status={status}
          statusFilters={STATUS_FILTERS}
          onStatusChange={setStatus}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sort={sort}
          onSortChange={setSort}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          exporting={exporting}
          onExport={handleExport}
          onReset={resetFilters}
          hasActiveFilters={hasActiveFilters}
        />
      </div>
    </div>
  );
};

export default PendingOrdersPage;
