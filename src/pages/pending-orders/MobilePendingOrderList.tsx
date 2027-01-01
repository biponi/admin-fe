import {
  Download,
  FileSpreadsheet,
  FileText,
  Hourglass,
  RotateCcw,
  ShoppingBag,
  X,
} from "lucide-react";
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
import { Skeleton } from "../../components/ui/skeleton";
import { Button } from "../../components/ui/button";
import { cn } from "../../lib/utils";
import { claude } from "../../lib/claude";
import { formatFraudDate } from "../../components/fraud/fraudTheme";
import type { PendingOrder, PendingOrderStatus } from "../../api/pendingOrder";
import { StatusBadge } from "./PendingOrderTable";
import { SORT_OPTIONS, sortChipText, type SortState } from "./exportUtils";

interface MobilePendingOrderListProps {
  orders: PendingOrder[];
  loading: boolean;
  total: number;
  liveCount: number;
  status: PendingOrderStatus | "all";
  statusFilters: { value: PendingOrderStatus | "all"; label: string }[];
  onStatusChange: (status: PendingOrderStatus | "all") => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  sort: SortState;
  onSortChange: (sort: SortState) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  exporting: "csv" | "pdf" | null;
  onExport: (format: "csv" | "pdf") => void;
  onReset: () => void;
  hasActiveFilters: boolean;
}

const sortSelectValue = (sort: SortState) =>
  sort ? `${sort.key}:${sort.dir}` : "none";

/** Mobile card-list view of pending orders — replaces column-hiding on small screens */
export const MobilePendingOrderList = ({
  orders,
  loading,
  total,
  liveCount,
  status,
  statusFilters,
  onStatusChange,
  searchQuery,
  onSearchChange,
  sort,
  onSortChange,
  page,
  totalPages,
  onPageChange,
  exporting,
  onExport,
  onReset,
  hasActiveFilters,
}: MobilePendingOrderListProps) => {
  const sortText = sortChipText(sort);
  const statusLabel = statusFilters.find((f) => f.value === status)?.label;
  const hasChips = status !== "all" || !!searchQuery.trim() || !!sortText;

  return (
    <div className='space-y-3'>
      <div className='flex gap-2 overflow-x-auto pb-1'>
        <div className={cn(claude.card, "shrink-0 px-3 py-2")}>
          <p className={claude.microLabel}>Awaiting</p>
          <p className='text-[14px] font-semibold text-[#141413] dark:text-[#FAFAFA] flex items-center gap-1'>
            <Hourglass className='h-3 w-3 text-[#9A4B2E] dark:text-[#E08A63]' />
            {liveCount}
          </p>
        </div>
        <div className={cn(claude.card, "shrink-0 px-3 py-2")}>
          <p className={claude.microLabel}>Shown</p>
          <p className='text-[14px] font-semibold text-[#141413] dark:text-[#FAFAFA] flex items-center gap-1'>
            <ShoppingBag className='h-3 w-3 text-[#8A877D] dark:text-[#808080]' />
            {total}
          </p>
        </div>
      </div>

      <div className='relative'>
        <Input
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder='Search order id, ref, paymentID, customer…'
          className={cn(claude.input, "h-10 pr-8")}
        />
        {searchQuery && (
          <button
            aria-label='Clear search'
            onClick={() => onSearchChange("")}
            className='absolute right-2 top-1/2 -translate-y-1/2 text-[#8A877D] dark:text-[#808080]'>
            <X className='h-3.5 w-3.5' />
          </button>
        )}
      </div>

      <div className='flex items-center gap-2'>
        <Select value={status} onValueChange={(v) => onStatusChange(v as PendingOrderStatus | "all")}>
          <SelectTrigger className={cn(claude.input, "h-9 flex-1 justify-between")}>
            <SelectValue placeholder='Status' />
          </SelectTrigger>
          <SelectContent>
            {statusFilters.map((filter) => (
              <SelectItem key={filter.value} value={filter.value}>
                {filter.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={sortSelectValue(sort)} onValueChange={(v) => {
          const option = SORT_OPTIONS.find((o) => `${o.key}:${o.dir}` === v);
          onSortChange(option ? { key: option.key, dir: option.dir } : null);
        }}>
          <SelectTrigger className={cn(claude.input, "h-9 flex-1 justify-between")}>
            <SelectValue placeholder='Sort' />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='none'>Default order</SelectItem>
            {SORT_OPTIONS.map((option) => (
              <SelectItem key={`${option.key}:${option.dir}`} value={`${option.key}:${option.dir}`}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Popover>
          <PopoverTrigger asChild>
            <Button
              size='icon'
              variant='outline'
              disabled={exporting !== null}
              className={cn(claude.btnOutline, "h-9 w-9 shrink-0")}
              aria-label='Export'>
              <Download className='h-4 w-4' />
            </Button>
          </PopoverTrigger>
          <PopoverContent align='end' className={cn(claude.card, "w-44 p-1")}>
            <button
              onClick={() => onExport("csv")}
              className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-[12px] text-[#141413] dark:text-[#FAFAFA] hover:bg-[#F5F1EA] hover:dark:bg-[#262626]'>
              <FileSpreadsheet className='h-3.5 w-3.5' />
              Export as CSV
            </button>
            <button
              onClick={() => onExport("pdf")}
              className='flex w-full items-center gap-2 rounded-md px-2 py-2 text-[12px] text-[#141413] dark:text-[#FAFAFA] hover:bg-[#F5F1EA] hover:dark:bg-[#262626]'>
              <FileText className='h-3.5 w-3.5' />
              Export as PDF
            </button>
          </PopoverContent>
        </Popover>

        <Button
          size='icon'
          variant='outline'
          disabled={!hasActiveFilters}
          onClick={onReset}
          className={cn(claude.btnOutline, "h-9 w-9 shrink-0")}
          aria-label='Reset filters'>
          <RotateCcw className='h-4 w-4' />
        </Button>
      </div>

      {hasChips && (
        <div className='flex gap-1.5 overflow-x-auto pb-1'>
          {status !== "all" && statusLabel && (
            <span className='flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
              Status: {statusLabel}
              <button
                onClick={() => onStatusChange("all")}
                className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                <X className='h-2.5 w-2.5' />
              </button>
            </span>
          )}
          {searchQuery.trim() && (
            <span className='flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
              Search: "{searchQuery.trim()}"
              <button
                onClick={() => onSearchChange("")}
                className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                <X className='h-2.5 w-2.5' />
              </button>
            </span>
          )}
          {sortText && (
            <span className='flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-[#F5F1EA] dark:bg-[#262626] py-1 pl-3 pr-1 text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
              {sortText}
              <button
                onClick={() => onSortChange(null)}
                className='grid h-[16px] w-[16px] place-items-center rounded-full'>
                <X className='h-2.5 w-2.5' />
              </button>
            </span>
          )}
        </div>
      )}

      {loading ? (
        <div className='space-y-2.5'>
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className='h-[108px] w-full rounded-xl bg-[#F5F1EA] dark:bg-[#262626]' />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className={cn(claude.card, "flex flex-col items-center gap-2 py-10 text-center")}>
          <div className={cn(claude.iconTile, "mb-1")}>
            <ShoppingBag className='w-4 h-4' />
          </div>
          <p className='text-sm font-semibold text-[#141413] dark:text-[#FAFAFA]'>No pending orders found</p>
          <p className='text-[11px] text-[#8A877D] dark:text-[#808080]'>
            Orders appear here the moment a customer starts bKash checkout.
          </p>
          {hasActiveFilters && (
            <Button
              size='sm'
              variant='outline'
              onClick={onReset}
              className={cn(claude.btnOutline, "h-7 mt-1 text-[11px]")}>
              Reset filters
            </Button>
          )}
        </div>
      ) : (
        <div className='space-y-2.5'>
          {orders.map((order) => (
            <div key={order.id} className={cn(claude.card, "p-3")}>
              <div className='flex items-start justify-between gap-2'>
                <div className='min-w-0'>
                  <p className='text-[12px] font-mono text-[#141413] dark:text-[#FAFAFA] truncate'>
                    {order.tempOrderNumber}
                  </p>
                  <p className='text-[12px] font-medium text-[#141413] dark:text-[#FAFAFA] truncate'>
                    {order.customer?.name || "Unknown"}
                  </p>
                  <p className='text-[11px] text-[#8A877D] dark:text-[#808080] tabular-nums'>
                    {order.customer?.phoneNumber}
                  </p>
                </div>
                <StatusBadge status={order.status} />
              </div>
              <div className='mt-2 flex items-center justify-between border-t border-[#E8E4DC] dark:border-[#292929] pt-2'>
                <span className='text-[11px] text-[#57554D] dark:text-[#A6A6A6]'>
                  {order.products?.length ?? 0} item
                  {(order.products?.length ?? 0) === 1 ? "" : "s"}
                </span>
                <span className='text-[12px] font-semibold text-[#141413] dark:text-[#FAFAFA] tabular-nums'>
                  ৳{order.totalPrice ?? 0}
                </span>
              </div>
              <div className='mt-1.5 flex items-center justify-between'>
                <span className='text-[10px] font-mono text-[#8A877D] dark:text-[#808080] truncate max-w-[160px]'>
                  {order.paymentId || "—"}
                </span>
                <span className='text-[10px] text-[#8A877D] dark:text-[#808080] whitespace-nowrap'>
                  {formatFraudDate(order.createdAt)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && orders.length > 0 && (
        <div className='flex items-center justify-between gap-2 pt-1'>
          <Button
            size='sm'
            variant='outline'
            disabled={page <= 0}
            onClick={() => onPageChange(page - 1)}
            className={cn(claude.btnOutline, "h-8 px-3 text-[11px]")}>
            Previous
          </Button>
          <span className='text-[11px] text-[#8A877D] dark:text-[#808080]'>
            Page {page + 1} of {Math.max(1, totalPages)}
          </span>
          <Button
            size='sm'
            variant='outline'
            disabled={page >= totalPages - 1}
            onClick={() => onPageChange(page + 1)}
            className={cn(claude.btnOutline, "h-8 px-3 text-[11px]")}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
};

export default MobilePendingOrderList;
