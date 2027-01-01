// ============================================
// FILE: components/reports/SalesOverviewCard.tsx
// ============================================
import React from "react";
import {
  ChartConfig,
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
} from "../../components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import { Download, ShoppingCart, DollarSign } from "lucide-react";
import { PieChart, Pie, Sector, Label } from "recharts";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import { PieSectorDataItem } from "recharts/types/polar/Pie";
import OrderBreakdownCharts from "./OrderBreakdownCharts";

interface SalesOverviewCardProps {
  data: any;
  duration?: string;
  onDownload: () => void;
}

/** Status-tinted tile theme, one tone per metric. */
const TILE_THEME = {
  indigo: {
    border: "border-indigo-200",
    headerBorder: "border-indigo-100",
    headerBg: "bg-indigo-50",
    iconBg: "bg-indigo-600",
    eyebrow: "text-indigo-600",
  },
  slate: {
    border: "border-slate-200",
    headerBorder: "border-slate-100",
    headerBg: "bg-slate-50",
    iconBg: "bg-slate-500",
    eyebrow: "text-slate-600",
  },
  pink: {
    border: "border-pink-200",
    headerBorder: "border-pink-100",
    headerBg: "bg-pink-50",
    iconBg: "bg-pink-600",
    eyebrow: "text-pink-600",
  },
  sky: {
    border: "border-sky-200",
    headerBorder: "border-sky-100",
    headerBg: "bg-sky-50",
    iconBg: "bg-sky-600",
    eyebrow: "text-sky-600",
  },
  emerald: {
    border: "border-emerald-200",
    headerBorder: "border-emerald-100",
    headerBg: "bg-emerald-50",
    iconBg: "bg-emerald-600",
    eyebrow: "text-emerald-600",
  },
  violet: {
    border: "border-violet-200",
    headerBorder: "border-violet-100",
    headerBg: "bg-violet-50",
    iconBg: "bg-violet-600",
    eyebrow: "text-violet-600",
  },
  amber: {
    border: "border-amber-200",
    headerBorder: "border-amber-100",
    headerBg: "bg-amber-50",
    iconBg: "bg-amber-600",
    eyebrow: "text-amber-600",
  },
  rose: {
    border: "border-rose-200",
    headerBorder: "border-rose-100",
    headerBg: "bg-rose-50",
    iconBg: "bg-rose-600",
    eyebrow: "text-rose-600",
  },
} as const;

/**
 * Mobile: fraud-page-style header band (icon chip + eyebrow label) over a
 * white body. Desktop (md+): half-width label tab popping out from behind
 * a more rounded card. Both are rendered; Tailwind's `hidden`/`md:hidden`
 * removes whichever doesn't apply from layout, so the shared grid still
 * sees exactly one visible cell per tile at any width.
 */
const SummaryTile = ({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
  tone: keyof typeof TILE_THEME;
}) => {
  const theme = TILE_THEME[tone];
  return (
    <>
      {/* Mobile — fraud-page-style header band card */}
      <div
        className={`md:hidden rounded-lg border ${theme.border} bg-background overflow-hidden`}>
        <div
          className={`px-3 py-2 border-b ${theme.headerBorder} ${theme.headerBg} flex items-center gap-2`}>
          <div
            className={`flex items-center justify-center w-6 h-6 rounded-md ${theme.iconBg} text-white shrink-0`}>
            <Icon className='w-3.5 h-3.5' />
          </div>
          <span
            className={`text-[10px] font-semibold uppercase tracking-wider ${theme.eyebrow} truncate`}>
            {label}
          </span>
        </div>
        <div className='px-3 py-3'>
          <div className='text-xl font-semibold text-foreground tabular-nums leading-none'>
            {value}
          </div>
        </div>
      </div>

      {/* Desktop — half-width tab popping out from behind the card */}
      <div className='hidden md:block relative pt-3.5'>
        <div
          className={`absolute -top-1 left-3 z-0 w-1/2 h-6 rounded-xl flex items-center justify-center px-2 ${theme.iconBg}`}>
          <span className='text-[10px] font-semibold uppercase tracking-wider text-white truncate'>
            {label}
          </span>
        </div>
        <div
          className={`relative z-10 rounded-2xl border-2 ${theme.border} bg-background px-3 pt-4 pb-3`}>
          <div className='text-xl md:text-2xl font-semibold text-foreground tabular-nums leading-none'>
            {value}
          </div>
        </div>
      </div>
    </>
  );
};

const chartConfig = {
  pending: {
    label: "Pending",
    color: "#f59e0b", // amber-500
  },
  processing: {
    label: "Processing",
    color: "#6366f1", // indigo-500
  },
  shipped: {
    label: "Shipped",
    color: "#8b5cf6", // violet-500
  },
  completed: {
    label: "Completed",
    color: "#10b981", // emerald-500
  },
  cancelled: {
    label: "Cancelled",
    color: "#ef4444", // red-500
  },
  cancel: {
    label: "Cancel",
    color: "#dc2626", // red-600
  },
  delete: {
    label: "Deleted",
    color: "#64748b", // slate-500
  },
  failed: {
    label: "Failed",
    color: "#dc2626", // red-600
  },
  default: {
    label: "Other",
    color: "#94a3b8", // slate-400
  },
} satisfies ChartConfig;

const SalesOverviewCard: React.FC<SalesOverviewCardProps> = ({
  data,
  duration = "",
  onDownload,
}) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: "BDT",
      minimumFractionDigits: 0,
    }).format(amount);
  };

  const totalOrders = data.statusBreakdown.reduce(
    (sum: number, item: any) => sum + item.count,
    0,
  );

  const chartData =
    data.statusBreakdown?.map((item: any) => ({
      name: item.status.charAt(0).toUpperCase() + item.status.slice(1),
      value: item.count,
      percent: (item.count / totalOrders) * 100,
      revenue: item.revenue,
      fill: `var(--color-${item.status})`,
    })) || [];

  const id = "pie-interactive";
  const [activeStatus, setActiveStatus] = React.useState(
    chartData && chartData.length > 0 ? (chartData[0]?.name ?? "") : "",
  );
  const activeIndex = React.useMemo(
    () =>
      chartData.findIndex(
        (item: { name: string }) => item.name === activeStatus,
      ),
    //eslint-disable-next-line react-hooks/exhaustive-deps
    [activeStatus],
  );

  return (
    <>
      <div className='bg-background rounded-xl border border-border shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden'>
        {/* Header */}
        <div className='p-4 md:p-5 border-b border-border'>
          <div className='flex items-start justify-between'>
            <div className='flex items-center gap-3'>
              <div className='w-9 h-9 rounded-lg bg-indigo-50 flex items-center justify-center shrink-0'>
                <ShoppingCart className='h-4.5 w-4.5 text-indigo-600' />
              </div>
              <div>
                <h3 className='text-lg font-semibold text-foreground'>
                  Sales Overview
                </h3>
                <p className='text-sm text-muted-foreground mt-1 hidden'>
                  Summary of sales performance for selected period
                </p>
              </div>
            </div>
            {useRoleCheck().hasRequiredPermission("Report", "download") && (
              <button
                onClick={onDownload}
                className='inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-muted-foreground bg-background border border-border rounded-lg hover:bg-muted transition-colors'>
                <Download className='h-3.5 w-3.5' />
                Download
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className='p-4 md:p-5'>
          <div className='grid gap-4 md:gap-6 lg:grid-cols-2'>
            {/* Summary Metrics */}
            <div className='space-y-3'>
              <div className='grid gap-3 grid-cols-1 md:grid-cols-2'>
                <SummaryTile
                  icon={ShoppingCart}
                  label='Total Orders'
                  value={data.summary?.totalOrders || 0}
                  tone='indigo'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Subtotal'
                  value={formatCurrency(data.summary?.subtotal || 0)}
                  tone='slate'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Discounts'
                  value={formatCurrency(data.summary?.totalDiscounts || 0)}
                  tone='pink'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Delivery Charge'
                  value={formatCurrency(
                    data.summary?.totalDeliveryCharges || 0,
                  )}
                  tone='sky'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Total Revenue'
                  value={formatCurrency(data.summary?.totalRevenue || 0)}
                  tone='emerald'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Avg Order Value'
                  value={formatCurrency(data.summary?.averageOrderValue || 0)}
                  tone='violet'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Total Paid'
                  value={formatCurrency(data.summary?.totalPaid || 0)}
                  tone='amber'
                />
                <SummaryTile
                  icon={DollarSign}
                  label='Remaining Amount'
                  value={formatCurrency(data.summary?.totalRemaining || 0)}
                  tone='rose'
                />
              </div>
            </div>

            {/* Status Breakdown Chart */}
            <div data-chart={id} className='flex flex-col'>
              <ChartStyle id={id} config={chartConfig} />
              <div className='flex-row items-start space-y-0 pb-4'>
                <div className='grid gap-1 w-full'>
                  <div className='flex items-start justify-between'>
                    <div>
                      <h4 className='text-sm font-semibold text-foreground'>
                        Order Status Distribution
                      </h4>
                      <p className='text-xs text-muted-foreground mt-1'>{duration}</p>
                    </div>
                    <Select
                      value={activeStatus}
                      onValueChange={setActiveStatus}>
                      <SelectTrigger
                        className='ml-auto h-8 w-[140px] rounded-lg border-border text-xs'
                        aria-label='Select a value'>
                        <SelectValue placeholder='Select status' />
                      </SelectTrigger>
                      <SelectContent align='end' className='rounded-lg'>
                        {chartData.map(
                          (item: { name: string }, index: number) => {
                            return (
                              <SelectItem
                                key={index}
                                value={item.name}
                                className='rounded-lg [&_span]:flex'>
                                <div className='flex items-center gap-2 text-xs'>
                                  <span
                                    className='flex h-3 w-3 shrink-0 rounded-xs'
                                    style={{
                                      backgroundColor: `var(--color-${item.name})`,
                                    }}
                                  />
                                  {item.name}
                                </div>
                              </SelectItem>
                            );
                          },
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
              <div className='flex flex-1 justify-center pb-0'>
                <ChartContainer
                  id={id}
                  config={chartConfig}
                  className='mx-auto aspect-square w-full max-w-[280px]'>
                  <PieChart>
                    <ChartTooltip
                      cursor={false}
                      content={<ChartTooltipContent />}
                    />
                    <Pie
                      data={chartData}
                      dataKey='value'
                      nameKey='name'
                      activeIndex={activeIndex}
                      isAnimationActive={true}
                      innerRadius={60}
                      strokeWidth={5}
                      activeShape={({
                        outerRadius = 0,
                        ...props
                      }: PieSectorDataItem) => (
                        <g>
                          <Sector {...props} outerRadius={outerRadius + 10} />
                          <Sector
                            {...props}
                            outerRadius={outerRadius + 25}
                            innerRadius={outerRadius + 12}
                          />
                        </g>
                      )}>
                      <Label
                        content={({ viewBox }) => {
                          if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                            return (
                              <text
                                x={viewBox.cx}
                                y={viewBox.cy}
                                textAnchor='middle'
                                dominantBaseline='middle'>
                                <tspan
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  className='fill-slate-900 text-3xl font-bold'>
                                  {chartData && chartData.length > 0
                                    ? chartData[activeIndex].value || 0
                                    : 0}
                                </tspan>
                                <tspan
                                  x={viewBox.cx}
                                  y={(viewBox.cy || 0) + 24}
                                  className='fill-slate-500'>
                                  Orders
                                </tspan>
                              </text>
                            );
                          }
                        }}
                      />
                    </Pie>
                  </PieChart>
                </ChartContainer>
              </div>
              <div className='flex flex-col items-center justify-center gap-2 text-sm mt-2'>
                <div className='flex items-center gap-2 leading-none font-semibold text-base text-foreground'>
                  {chartData && chartData.length > 0
                    ? chartData[activeIndex].name
                    : ""}
                  :{" "}
                  {chartData && chartData.length > 0
                    ? chartData[activeIndex].value
                    : ""}{" "}
                  orders (
                  {chartData && chartData.length > 0
                    ? (chartData[activeIndex].percent ?? 0 * 100).toFixed(2)
                    : "0.00"}
                  % of total volume)
                </div>
                <div className='text-muted-foreground leading-none'>
                  Total Orders: {totalOrders}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <OrderBreakdownCharts
        data={data?.creatorBreakdown}
        duration={duration}
        chartData={data?.statusBreakdown.map((item: any) => ({
          status: item.status,
          orders: item.count,
          amount: item.revenue,
        }))}
      />
    </>
  );
};

export default SalesOverviewCard;
