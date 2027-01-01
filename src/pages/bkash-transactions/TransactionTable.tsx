import {
  Ban,
  CheckCircle2,
  Clock,
  CreditCard,
  History,
  RotateCcw,
  Search,
  Timer,
  XCircle,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/table";
import { Button } from "../../components/ui/button";
import { Skeleton } from "../../components/ui/skeleton";
import { cn } from "../../lib/utils";
import { claude } from "../../lib/claude";
import { statusColors } from "../../lib/claudeChart";
import { useChartColors } from "../../hooks/use-chart-colors";
import { formatFraudDate } from "../../components/fraud/fraudTheme";
import type {
  BkashEventType,
  BkashGroupedTransaction,
  BkashPaymentStatus,
} from "../../api/bkashTransaction";

/**
 * Event tones on the Claude palette (statusColors good/warn/bad/neutral plus a
 * coral accent for refund events), mirroring the ToneBadge idiom from the
 * inventory report scaffold.
 */
type Tone = keyof typeof statusColors | "accent";

const ACCENT_TONE = { text: "#9A4B2E", bg: "#FAF0EA", border: "#F0D5C8" };
const ACCENT_TONE_DARK = { text: "#E08A63", bg: "#2A1F16", border: "#47351F" };
const toneColor = (
  tone: Tone,
  tones: Record<keyof typeof statusColors, { text: string; bg: string; border: string }>,
  isDark: boolean,
) => (tone === "accent" ? (isDark ? ACCENT_TONE_DARK : ACCENT_TONE) : tones[tone]);

export const EVENT_TONE: Record<BkashEventType, { label: string; tone: Tone; icon: LucideIcon }> = {
  payment_initiated: { label: "Initiated", tone: "neutral", icon: CreditCard },
  create_result: { label: "Create Result", tone: "neutral", icon: CreditCard },
  callback_received: { label: "Callback", tone: "neutral", icon: History },
  execute_success: { label: "Executed", tone: "good", icon: CheckCircle2 },
  execute_failed: { label: "Failed", tone: "bad", icon: XCircle },
  order_converted: { label: "Converted", tone: "good", icon: CheckCircle2 },
  payment_timeout: { label: "Timeout", tone: "warn", icon: Timer },
  payment_not_found: { label: "Not Found", tone: "warn", icon: Clock },
  refund_initiated: { label: "Refund Started", tone: "accent", icon: RotateCcw },
  refund_success: { label: "Refunded", tone: "accent", icon: RotateCcw },
  refund_failed: { label: "Refund Failed", tone: "bad", icon: Ban },
  query: { label: "Query", tone: "neutral", icon: Search },
  search: { label: "Search", tone: "neutral", icon: Search },
};

export const EventBadge = ({ eventType }: { eventType: BkashEventType }) => {
  const { statusColors: tones, isDark } = useChartColors();
  const event = EVENT_TONE[eventType] || EVENT_TONE.callback_received;
  const c = toneColor(event.tone, tones, isDark);
  const Icon = event.icon;
  return (
    <span
      className='inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap'
      style={{ color: c.text, backgroundColor: c.bg, borderColor: c.border }}>
      <Icon className='h-3 w-3' />
      {event.label}
    </span>
  );
};

/**
 * Derived per-payment status tones (see BkashPaymentStatus), using the same
 * palette mapping as EVENT_TONE.
 */
export const STATUS_TONE: Record<
  BkashPaymentStatus,
  { label: string; tone: Tone; icon: LucideIcon }
> = {
  initiated: { label: "Initiated", tone: "neutral", icon: CreditCard },
  processing: { label: "Processing", tone: "warn", icon: History },
  successful: { label: "Successful", tone: "good", icon: CheckCircle2 },
  converted: { label: "Converted", tone: "good", icon: CheckCircle2 },
  failed: { label: "Failed", tone: "bad", icon: XCircle },
  timed_out: { label: "Timed Out", tone: "warn", icon: Timer },
  not_found: { label: "Not Found", tone: "warn", icon: Clock },
  refunding: { label: "Refunding", tone: "accent", icon: RotateCcw },
  refunded: { label: "Refunded", tone: "accent", icon: RotateCcw },
  refund_failed: { label: "Refund Failed", tone: "bad", icon: Ban },
};

export const StatusBadge = ({ status }: { status: BkashPaymentStatus }) => {
  const { statusColors: tones, isDark } = useChartColors();
  const statusTone = STATUS_TONE[status] || STATUS_TONE.initiated;
  const c = toneColor(statusTone.tone, tones, isDark);
  const Icon = statusTone.icon;
  return (
    <span
      className='inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium whitespace-nowrap'
      style={{ color: c.text, backgroundColor: c.bg, borderColor: c.border }}>
      <Icon className='h-3 w-3' />
      {statusTone.label}
    </span>
  );
};

interface TransactionTableProps {
  transactions: BkashGroupedTransaction[];
  loading: boolean;
  onView: (paymentId: string) => void;
  emptyMessage?: string;
}

/** Table of bKash payments (one row per paymentID) shared by the list/filter views */
const TransactionTable = ({
  transactions,
  loading,
  onView,
  emptyMessage = "No payments found",
}: TransactionTableProps) => {
  if (loading) {
    return (
      <div className='space-y-2 px-3 py-3'>
        {[...Array(5)].map((_, i) => (
          <Skeleton key={i} className='h-11 w-full rounded-md bg-[#F5F1EA] dark:bg-[#262626]' />
        ))}
      </div>
    );
  }

  if (transactions.length === 0) {
    return (
      <div className='flex flex-col items-center justify-center px-4 py-10 text-center'>
        <div className={cn(claude.iconTile, "mb-3")}>
          <CreditCard className='w-4 h-4' />
        </div>
        <div className='text-sm font-semibold text-[#141413] dark:text-[#FAFAFA]'>{emptyMessage}</div>
        <p className='mt-1 text-[11px] text-[#8A877D] dark:text-[#808080]'>
          Each row is one bKash payment, grouped by paymentID.
        </p>
      </div>
    );
  }

  const th = cn(
    "h-9 px-3 text-[10px] font-semibold uppercase tracking-wider text-[#8A877D] dark:text-[#808080]",
  );

  return (
    <Table>
      <TableHeader>
        <TableRow className='hover:bg-transparent border-[#E8E4DC] dark:border-[#292929]'>
          <TableHead className={th}>Status</TableHead>
          <TableHead className={th}>Payment / TrxID</TableHead>
          <TableHead className={th}>Order</TableHead>
          <TableHead className={cn(th, "hidden md:table-cell")}>Amount</TableHead>
          <TableHead className={cn(th, "hidden lg:table-cell")}>Mobile</TableHead>
          <TableHead className={cn(th, "hidden lg:table-cell")}>Events</TableHead>
          <TableHead className={th}>Last activity</TableHead>
          <TableHead className='h-9 px-3' />
        </TableRow>
      </TableHeader>
      <TableBody>
        {transactions.map((tx) => (
          <TableRow key={tx.paymentId} className='border-[#E8E4DC] dark:border-[#292929] hover:bg-[#F5F1EA] hover:dark:bg-[#262626]'>
            <TableCell className='px-3 py-2.5'>
              {tx.lastErrorMessage ? (
                <span
                  title={tx.lastErrorMessage}
                  className='inline-flex cursor-help'>
                  <StatusBadge status={tx.currentStatus} />
                </span>
              ) : (
                <StatusBadge status={tx.currentStatus} />
              )}
            </TableCell>
            <TableCell className='px-3 py-2.5'>
              <div className='text-[11px] font-mono text-[#141413] dark:text-[#FAFAFA] truncate max-w-[180px]'>
                {tx.paymentId || "—"}
              </div>
              <div className='text-[10px] font-mono text-[#8A877D] dark:text-[#808080] truncate max-w-[180px]'>
                {tx.trxID || ""}
              </div>
            </TableCell>
            <TableCell className='px-3 py-2.5'>
              <div className='text-[11px] text-[#57554D] dark:text-[#A6A6A6] tabular-nums'>
                {tx.orderNumber ? `#${tx.orderNumber}` : tx.orderId || "—"}
              </div>
            </TableCell>
            <TableCell className='px-3 py-2.5 hidden md:table-cell'>
              <div className='text-[11px] font-semibold text-[#141413] dark:text-[#FAFAFA] tabular-nums'>
                {tx.amount != null ? `৳${tx.amount}` : "—"}
              </div>
            </TableCell>
            <TableCell className='px-3 py-2.5 hidden lg:table-cell'>
              <span className='text-[11px] text-[#57554D] dark:text-[#A6A6A6] tabular-nums'>
                {tx.mobileNumber || "—"}
              </span>
            </TableCell>
            <TableCell className='px-3 py-2.5 hidden lg:table-cell'>
              <span className='text-[11px] text-[#8A877D] dark:text-[#808080] tabular-nums whitespace-nowrap'>
                {tx.eventCount} {tx.eventCount === 1 ? "event" : "events"}
              </span>
            </TableCell>
            <TableCell className='px-3 py-2.5'>
              <span className='text-[11px] text-[#8A877D] dark:text-[#808080] whitespace-nowrap'>
                {formatFraudDate(tx.lastEventAt)}
              </span>
            </TableCell>
            <TableCell className='px-3 py-2.5 text-right'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => onView(tx.paymentId)}
                className={cn(claude.btnOutline, "h-7 px-2.5 text-[11px] gap-1.5")}>
                <History className='h-3 w-3' />
                Timeline
              </Button>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
};

/** Shared pagination footer */
export const TablePagination = ({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) => (
  <div className='flex items-center justify-between px-3 py-2 border-t border-[#E8E4DC] dark:border-[#292929] bg-[#FAF9F6] dark:bg-[#121212]'>
    <span className={claude.microLabel}>
      Page {page + 1} of {Math.max(1, totalPages)}
    </span>
    <div className='flex items-center gap-1.5'>
      <Button
        variant='outline'
        size='sm'
        disabled={page <= 0}
        onClick={() => onChange(page - 1)}
        className={cn(claude.btnOutline, "h-7 px-2.5 text-[11px]")}>
        Previous
      </Button>
      <Button
        variant='outline'
        size='sm'
        disabled={page >= totalPages - 1}
        onClick={() => onChange(page + 1)}
        className={cn(claude.btnOutline, "h-7 px-2.5 text-[11px]")}>
        Next
      </Button>
    </div>
  </div>
);

export default TransactionTable;
