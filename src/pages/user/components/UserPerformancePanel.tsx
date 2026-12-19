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
import { Package, ShoppingCart, Activity, Clock } from "lucide-react";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";
import { ActivityPillGrid, ActivityPillDay } from "../../admin/components/ActivityPillGrid";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../../components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";

dayjs.extend(relativeTime);

interface UserPerformancePanelProps {
  isLoading: boolean;
  error: any;
  userDetail: UserPerformanceDetailResponse | null;
}

const ZINC_RAMP = ["#d4d4d8", "#a1a1aa", "#52525b", "#18181b"] as const;
const ZINC_EMPTY = "#f4f4f5";

const trendChartConfig: ChartConfig = {
  orderActions: { label: "Order Actions", color: "#7c3aed" },
  productAdjustments: { label: "Stock Adjustments", color: "#10b981" },
};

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
      <Card className='border-zinc-200'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-zinc-900'>
            <Activity className='w-5 h-5 text-zinc-500' />
            Performance Overview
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
            {/* Total Activities */}
            <div className='bg-white border border-zinc-200 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 relative overflow-hidden hover:shadow-md transition-all'>
              <div className='absolute left-0 top-0 bottom-0 w-1 bg-zinc-900' />
              <div className='relative'>
                <div className='flex items-center justify-between mb-2'>
                  <p className='text-[12px] font-medium text-zinc-700'>
                    Total Activities
                  </p>
                  <Activity className='w-5 h-5 text-zinc-500' />
                </div>
                <p className='text-[22px] font-bold text-zinc-900 leading-none'>
                  {(
                    userDetail.summary.totalOrderActions +
                    userDetail.summary.totalProductAdjustments
                  ).toLocaleString()}
                </p>
                <p className='text-[11px] text-zinc-500 mt-1.5'>
                  All time operations
                </p>
              </div>
            </div>

            {/* Order Actions */}
            <div className='bg-white border border-zinc-200 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 relative overflow-hidden hover:shadow-md transition-all'>
              <div className='absolute left-0 top-0 bottom-0 w-1 bg-violet-500' />
              <div className='relative'>
                <div className='flex items-center justify-between mb-2'>
                  <p className='text-[12px] font-medium text-zinc-700'>
                    Order Actions
                  </p>
                  <ShoppingCart className='w-5 h-5 text-violet-600' />
                </div>
                <p className='text-[22px] font-bold text-violet-600 leading-none'>
                  {userDetail.summary.totalOrderActions.toLocaleString()}
                </p>
                <p className='text-[11px] text-zinc-500 mt-1.5'>
                  {userDetail.orderOperations.breakdown.length} operation types
                </p>
              </div>
            </div>

            {/* Product Adjustments */}
            <div className='bg-white border border-zinc-200 rounded-xl shadow-[0_1px_3px_rgba(0,0,0,0.04)] p-4 relative overflow-hidden hover:shadow-md transition-all'>
              <div className='absolute left-0 top-0 bottom-0 w-1 bg-emerald-500' />
              <div className='relative'>
                <div className='flex items-center justify-between mb-2'>
                  <p className='text-[12px] font-medium text-zinc-700'>
                    Stock Adjustments
                  </p>
                  <Package className='w-5 h-5 text-emerald-600' />
                </div>
                <p className='text-[22px] font-bold text-emerald-600 leading-none'>
                  {userDetail.summary.totalProductAdjustments.toLocaleString()}
                </p>
                <p className='text-[11px] text-zinc-500 mt-1.5'>
                  {userDetail.productAdjustments.typeBreakdown.length}{" "}
                  adjustment types
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* GitHub-style activity board + trend chart */}
      <div className='grid gap-4 lg:grid-cols-2'>
        <Card className='border-zinc-200'>
          <CardHeader className='p-4 pb-2'>
            <CardTitle className='text-sm text-zinc-900'>Activity board</CardTitle>
            <CardDescription>Daily activity over the selected range</CardDescription>
          </CardHeader>
          <CardContent className='p-4 pt-0'>
            {pillDays.length === 0 ? (
              <p className='text-sm text-zinc-500'>No activity in this period</p>
            ) : (
              <>
                <div className='hidden mobile:block'>
                  <ActivityPillGrid
                    days={pillDays}
                    totalDays={60}
                    showDayLabels={false}
                    colorRamp={ZINC_RAMP}
                    emptyColor={ZINC_EMPTY}
                    labelClassName='text-zinc-400'
                    tooltipClassName='bg-zinc-900 text-white text-xs rounded-md border border-white/10 shadow-none'
                  />
                </div>
                <div className='mobile:hidden'>
                  <ActivityPillGrid
                    days={pillDays}
                    totalDays={90}
                    colorRamp={ZINC_RAMP}
                    emptyColor={ZINC_EMPTY}
                    labelClassName='text-zinc-400'
                    tooltipClassName='bg-zinc-900 text-white text-xs rounded-md border border-white/10 shadow-none'
                  />
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {userDetail.activityTrend.length > 0 && (
          <Card className='border-zinc-200'>
            <CardHeader className='p-4 pb-2'>
              <CardTitle className='text-sm text-zinc-900'>Trend</CardTitle>
              <CardDescription>Order actions vs. stock adjustments</CardDescription>
            </CardHeader>
            <CardContent className='p-4 pt-0'>
              <ChartContainer config={trendChartConfig} className='max-h-[260px] w-full'>
                <BarChart accessibilityLayer data={userDetail.activityTrend}>
                  <CartesianGrid vertical={false} stroke='#e4e4e7' />
                  <XAxis
                    dataKey='date'
                    tickLine={false}
                    tickMargin={10}
                    axisLine={false}
                    tickFormatter={(value) => dayjs(value).format("MMM D")}
                  />
                  <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent indicator='dashed' />}
                  />
                  <Bar dataKey='orderActions' fill='var(--color-orderActions)' radius={4} />
                  <Bar
                    dataKey='productAdjustments'
                    fill='var(--color-productAdjustments)'
                    radius={4}
                  />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Operations Breakdown */}
      <Card className='border-zinc-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-zinc-900'>
            <ShoppingCart className='w-5 h-5 text-violet-600' />
            Order Operations Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className='p-4 pt-0'>
          <div className='grid gap-3 sm:grid-cols-2 lg:grid-cols-4'>
            {userDetail.orderOperations.breakdown.map((op) => (
              <div
                key={op.operation}
                className='bg-white border border-zinc-200 rounded-lg hover:border-violet-300 hover:shadow-md transition-all p-4'>
                <div className='flex items-center justify-between mb-2'>
                  <Badge variant='secondary' className='text-xs capitalize'>
                    {op.operation.replace(/_/g, " ")}
                  </Badge>
                  <span className='text-[15px] font-bold text-violet-600'>
                    {op.count}
                  </span>
                </div>
                <div className='flex items-center text-[11px] text-zinc-500 mt-1.5'>
                  <Clock className='w-3 h-3 mr-1' />
                  {dayjs(op.lastPerformed).fromNow()}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Product Adjustments Breakdown */}
      <Card className='border-zinc-200 shadow-[0_1px_3px_rgba(0,0,0,0.04)]'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-zinc-900'>
            <Package className='w-5 h-5 text-emerald-600' />
            Product Adjustments Breakdown
          </CardTitle>
        </CardHeader>
        <CardContent className='p-4 pt-0'>
          <div className='grid gap-4 sm:grid-cols-3'>
            {userDetail.productAdjustments.typeBreakdown.map((type) => (
              <div
                key={type.type}
                className='bg-white border border-zinc-200 rounded-lg hover:border-emerald-300 hover:shadow-md transition-all p-4'>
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
                  <span className='text-zinc-600'>Quantity Change: </span>
                  <span
                    className={`font-semibold ${
                      type.totalQuantityChange > 0
                        ? "text-emerald-600"
                        : type.totalQuantityChange < 0
                        ? "text-rose-600"
                        : "text-zinc-600"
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
