import React, { useMemo } from "react";
import { UserPerformanceDetailResponse } from "../../../api/adminAudit";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Badge } from "../../../components/ui/badge";
import { Skeleton } from "../../../components/ui/skeleton";
import { Alert, AlertDescription } from "../../../components/ui/alert";
import {
  Package,
  ShoppingCart,
  Activity,
  Clock,
  PackagePlus,
  Ban,
  PencilLine,
  Truck,
  LucideIcon,
} from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { ActivityPillGrid, ActivityPillDay } from "../../admin/components/ActivityPillGrid";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "../../../components/ui/chart";
import { Area, AreaChart, CartesianGrid, Line, LineChart, XAxis } from "recharts";

dayjs.extend(relativeTime);

interface UserPerformancePanelProps {
  isLoading: boolean;
  error: any;
  userDetail: UserPerformanceDetailResponse | null;
}

const ZINC_RAMP = ["#d4d4d8", "#a1a1aa", "#52525b", "#18181b"] as const;
const ZINC_EMPTY = "#f4f4f5";

// Recessive hairline that actually flips with the theme — a literal hex
// here goes invisible (or glaring) against the dark chart surface.
const GRID_STROKE = "hsl(var(--border))";
const activeDotStyle = { r: 4, strokeWidth: 2, stroke: "hsl(var(--background))" };

// Violet/emerald pair, six-checks validated (node scripts/validate_palette.js
// in the dataviz skill): light passes with a contrast WARN on emerald,
// relieved by the legend + tooltip; the emerald step is darkened for the
// dark surface (#10b981 fails the dark lightness band) while violet holds.
const trendChartConfig: ChartConfig = {
  orderActions: { label: "Order Actions", theme: { light: "#7c3aed", dark: "#7c3aed" } },
  productAdjustments: {
    label: "Stock Adjustments",
    theme: { light: "#10b981", dark: "#059669" },
  },
};

// Colorblind-validated categorical slots (blue/red/yellow/green), with
// distinct light/dark steps per the dataviz six-checks validator — see
// `scripts/validate_palette.js` in the dataviz skill. Yellow sits below the
// 3:1 contrast floor on the light surface and yellow/green sit in the CVD
// floor band on the dark surface, so both series are also direct-labeled
// via the legend + tooltip rather than relying on color alone.
const orderPerformanceChartConfig: ChartConfig = {
  created: { label: "Created", theme: { light: "#2a78d6", dark: "#3987e5" } },
  cancelled: { label: "Cancelled", theme: { light: "#e34948", dark: "#e66767" } },
  modified: { label: "Modified", theme: { light: "#eda100", dark: "#c98500" } },
  active: { label: "Active", theme: { light: "#008300", dark: "#008300" } },
};

interface StatTileProps {
  icon: LucideIcon;
  label: string;
  value: string;
  caption: string;
  iconClassName: string;
  valueClassName?: string;
  /** Brass-accented card chrome for the one headline figure on a tab — mirrors the Commission tab's "Total earned" tile. */
  highlight?: boolean;
}

const StatTile: React.FC<StatTileProps> = ({
  icon: Icon,
  label,
  value,
  caption,
  iconClassName,
  valueClassName,
  highlight,
}) => (
  <div
    className={
      highlight
        ? "rounded-2xl border border-[#d6b267]/25 bg-gradient-to-br from-[#d6b267]/[0.08] via-card to-card p-4 shadow-sm transition-all hover:shadow-md"
        : "rounded-2xl border border-border bg-card p-4 shadow-sm transition-all hover:shadow-md"
    }>
    <div className='flex items-center gap-3'>
      <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}>
        <Icon className='h-5 w-5' />
      </div>
      <div className='min-w-0'>
        <p
          className={`text-xl font-semibold leading-none tabular-nums ${
            valueClassName ?? "text-foreground"
          }`}>
          {value}
        </p>
        <p className='mt-1.5 text-[12px] font-medium text-foreground'>{label}</p>
      </div>
    </div>
    <p className='mt-2.5 text-[11px] text-muted-foreground'>{caption}</p>
  </div>
);

export const UserPerformancePanel: React.FC<UserPerformancePanelProps> = ({
  error,
  isLoading,
  userDetail,
}) => {
  const pillDays: ActivityPillDay[] = useMemo(
    () =>
      (userDetail?.activityTrend ?? []).map((t) => ({
        date: t.date,
        count: t.orderActions + t.productAdjustments,
      })),
    [userDetail],
  );

  if (isLoading && !userDetail) {
    return (
      <div className='space-y-4'>
        <Card>
          <CardHeader>
            <Skeleton className='h-6 w-48' />
          </CardHeader>
          <CardContent>
            <div className='grid gap-3 md:grid-cols-3'>
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className='h-24' />
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className='pt-6'>
          <Alert variant='destructive'>
            <AlertDescription>Error: {error}</AlertDescription>
          </Alert>
        </CardContent>
      </Card>
    );
  }

  if (!userDetail) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Performance Overview</CardTitle>
          <CardDescription>No performance data available</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <div className='space-y-5'>
      {/* Performance Summary Card */}
      <Card className='border-border'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-foreground'>
            <Activity className='w-5 h-5 text-muted-foreground' />
            Performance overview
          </CardTitle>
          <CardDescription>
            Your activity from{" "}
            {dayjs(userDetail.summary.dateRange.startDate).format(
              "MMM DD, YYYY"
            )}{" "}
            to{" "}
            {dayjs(userDetail.summary.dateRange.endDate).format("MMM DD, YYYY")}
          </CardDescription>
        </CardHeader>

        <CardContent className='p-4 pt-0'>
          <div className='grid gap-3 md:grid-cols-3'>
            <StatTile
              icon={Activity}
              label='Total activities'
              value={(
                userDetail.summary.totalOrderActions +
                userDetail.summary.totalProductAdjustments
              ).toLocaleString()}
              caption='All time operations'
              iconClassName='bg-[#d6b267]/15 text-[#ad8a34] dark:text-[#e3c888]'
              highlight
            />
            <StatTile
              icon={ShoppingCart}
              label='Order actions'
              value={userDetail.summary.totalOrderActions.toLocaleString()}
              caption={`${userDetail.orderOperations.breakdown.length} operation types`}
              iconClassName='bg-violet-500/10 text-violet-600'
              valueClassName='text-violet-600'
            />
            <StatTile
              icon={Package}
              label='Stock adjustments'
              value={userDetail.summary.totalProductAdjustments.toLocaleString()}
              caption={`${userDetail.productAdjustments.typeBreakdown.length} adjustment types`}
              iconClassName='bg-emerald-500/10 text-emerald-600'
              valueClassName='text-emerald-600'
            />
          </div>
        </CardContent>
      </Card>

      {/* Order Performance — precise counts of orders this user owns
          (created by them), scoped to the same date range, bucketed by
          current lifecycle status. */}
      <Card className='border-border'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-foreground'>
            <ShoppingCart className='w-5 h-5 text-muted-foreground' />
            Order performance
          </CardTitle>
          <CardDescription>
            Orders you created in the selected range, by current status
          </CardDescription>
        </CardHeader>
        <CardContent className='p-4 pt-0 space-y-4'>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            <StatTile
              icon={PackagePlus}
              label='Created'
              value={userDetail.orderPerformance.summary.created.toLocaleString()}
              caption='Total orders created'
              iconClassName='bg-blue-500/10 text-blue-600'
              valueClassName='text-blue-600'
            />
            <StatTile
              icon={Ban}
              label='Cancelled'
              value={userDetail.orderPerformance.summary.cancelled.toLocaleString()}
              caption='Status: cancelled'
              iconClassName='bg-rose-500/10 text-rose-600'
              valueClassName='text-rose-600'
            />
            <StatTile
              icon={PencilLine}
              label='Modified'
              value={userDetail.orderPerformance.summary.modified.toLocaleString()}
              caption='Had a modification'
              iconClassName='bg-amber-500/10 text-amber-600'
              valueClassName='text-amber-600'
            />
            <StatTile
              icon={Truck}
              label='Active'
              value={userDetail.orderPerformance.summary.active.toLocaleString()}
              caption='Pending, processing, shipped or completed'
              iconClassName='bg-green-500/10 text-green-600'
              valueClassName='text-green-600'
            />
          </div>

          {userDetail.orderPerformance.trend.length > 0 && (
            <ChartContainer config={orderPerformanceChartConfig} className='max-h-[280px] w-full'>
              <LineChart accessibilityLayer data={userDetail.orderPerformance.trend}>
                <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                <XAxis
                  dataKey='date'
                  tickLine={false}
                  tickMargin={10}
                  axisLine={false}
                  tickFormatter={(value) => dayjs(value).format("MMM D")}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      labelFormatter={(value) => dayjs(value).format("MMM D, YYYY")}
                    />
                  }
                />
                <ChartLegend content={<ChartLegendContent />} />
                <Line
                  type='monotone'
                  dataKey='created'
                  stroke='var(--color-created)'
                  strokeWidth={2}
                  dot={false}
                  activeDot={activeDotStyle}
                />
                <Line
                  type='monotone'
                  dataKey='cancelled'
                  stroke='var(--color-cancelled)'
                  strokeWidth={2}
                  dot={false}
                  activeDot={activeDotStyle}
                />
                <Line
                  type='monotone'
                  dataKey='modified'
                  stroke='var(--color-modified)'
                  strokeWidth={2}
                  dot={false}
                  activeDot={activeDotStyle}
                />
                <Line
                  type='monotone'
                  dataKey='active'
                  stroke='var(--color-active)'
                  strokeWidth={2}
                  dot={false}
                  activeDot={activeDotStyle}
                />
              </LineChart>
            </ChartContainer>
          )}
        </CardContent>
      </Card>

      {/* GitHub-style activity board + trend chart */}
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card className='border-border'>
          <CardHeader className='p-4 pb-2'>
            <CardTitle className='text-sm text-foreground'>Activity board</CardTitle>
            <CardDescription>Daily activity over the selected range</CardDescription>
          </CardHeader>
          <CardContent className='p-4 pt-0'>
            {pillDays.length === 0 ? (
              <p className='text-sm text-muted-foreground'>No activity in this period</p>
            ) : (
              <>
                <div className='hidden mobile:block'>
                  <ActivityPillGrid
                    days={pillDays}
                    totalDays={60}
                    showDayLabels={false}
                    colorRamp={ZINC_RAMP}
                    emptyColor={ZINC_EMPTY}
                    labelClassName='text-muted-foreground'
                    tooltipClassName='bg-zinc-900 text-white text-xs rounded-md border border-white/10 shadow-none'
                  />
                </div>
                <div className='mobile:hidden'>
                  <ActivityPillGrid
                    days={pillDays}
                    totalDays={90}
                    colorRamp={ZINC_RAMP}
                    emptyColor={ZINC_EMPTY}
                    labelClassName='text-muted-foreground'
                    tooltipClassName='bg-zinc-900 text-white text-xs rounded-md border border-white/10 shadow-none'
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {userDetail.activityTrend.length > 0 && (
          <Card className='border-border'>
            <CardHeader className='p-4 pb-2'>
              <CardTitle className='text-sm text-foreground'>Trend</CardTitle>
              <CardDescription>Order actions vs. stock adjustments</CardDescription>
            </CardHeader>
            <CardContent className='p-4 pt-0'>
              <ChartContainer config={trendChartConfig} className='max-h-[260px] w-full'>
                <AreaChart accessibilityLayer data={userDetail.activityTrend}>
                  <defs>
                    <linearGradient id='fillOrderActions' x1='0' y1='0' x2='0' y2='1'>
                      <stop offset='5%' stopColor='var(--color-orderActions)' stopOpacity={0.25} />
                      <stop offset='95%' stopColor='var(--color-orderActions)' stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id='fillProductAdjustments' x1='0' y1='0' x2='0' y2='1'>
                      <stop
                        offset='5%'
                        stopColor='var(--color-productAdjustments)'
                        stopOpacity={0.25}
                      />
                      <stop
                        offset='95%'
                        stopColor='var(--color-productAdjustments)'
                        stopOpacity={0}
                      />
                    </linearGradient>
                  </defs>
                  <CartesianGrid vertical={false} stroke={GRID_STROKE} />
                  <XAxis
                    dataKey='date'
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => dayjs(value).format("MMM D")}
                  />
                  <ChartTooltip
                    cursor={{ stroke: GRID_STROKE, strokeWidth: 1 }}
                    content={
                      <ChartTooltipContent
                        indicator='dot'
                        labelFormatter={(value) => dayjs(value).format("MMM D, YYYY")}
                      />
                    }
                  />
                  <ChartLegend content={<ChartLegendContent />} />
                  <Area
                    type='monotone'
                    dataKey='orderActions'
                    stroke='var(--color-orderActions)'
                    strokeWidth={2}
                    fill='url(#fillOrderActions)'
                    dot={false}
                    activeDot={activeDotStyle}
                  />
                  <Area
                    type='monotone'
                    dataKey='productAdjustments'
                    stroke='var(--color-productAdjustments)'
                    strokeWidth={2}
                    fill='url(#fillProductAdjustments)'
                    dot={false}
                    activeDot={activeDotStyle}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Operations Breakdown */}
      <Card className='border-border'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-foreground'>
            <ShoppingCart className='w-5 h-5 text-violet-600' />
            Order operations breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className='p-4 pt-0'>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {userDetail.orderOperations.breakdown.map((op) => (
              <div
                key={op.operation}
                className='rounded-xl border border-border bg-card p-4 transition-all hover:border-violet-300 hover:shadow-md'>
                <div className='flex items-center justify-between mb-2'>
                  <Badge variant='secondary' className='text-xs capitalize'>
                    {op.operation.replace(/_/g, " ")}
                  </Badge>
                  <span className='text-[15px] font-bold text-violet-600'>
                    {op.count}
                  </span>
                </div>
                <div className='flex items-center text-[11px] text-muted-foreground mt-1.5'>
                  <Clock className='w-3 h-3 mr-1' />
                  {dayjs(op.lastPerformed).fromNow()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Product Adjustments Breakdown */}
      <Card className='border-border'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-foreground'>
            <Package className='w-5 h-5 text-emerald-600' />
            Product adjustments breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className='p-4 pt-0'>
          <div className='grid gap-4 sm:grid-cols-3'>
            {userDetail.productAdjustments.typeBreakdown.map((type) => (
              <div
                key={type.type}
                className='rounded-xl border border-border bg-card p-4 transition-all hover:border-emerald-300 hover:shadow-md'>
                <div className='flex items-center justify-between mb-2'>
                  <Badge
                    variant={
                      type.type === "add"
                        ? "default"
                        : type.type === "remove"
                        ? "destructive"
                        : "secondary"
                    }
                    className='text-sm capitalize'>
                    {type.type}
                  </Badge>
                  <span className='text-[15px] font-bold'>{type.count}</span>
                </div>
                <div className='text-sm'>
                  <span className='text-muted-foreground'>Quantity change: </span>
                  <span
                    className={`font-semibold ${
                      type.totalQuantityChange > 0
                        ? "text-emerald-600"
                        : type.totalQuantityChange < 0
                        ? "text-rose-600"
                        : "text-muted-foreground"
                    }`}>
                    {type.totalQuantityChange > 0 ? "+" : ""}
                    {type.totalQuantityChange.toLocaleString()}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
