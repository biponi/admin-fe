import React, { useMemo } from "react";
import dayjs from "dayjs";
import { UserPerformanceDetailResponse } from "../../../api/adminAudit";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../../../components/ui/card";
import { Flame, Gauge, ListOrdered } from "lucide-react";
import { ActivityPillGrid, ActivityPillDay } from "../../admin/components/ActivityPillGrid";

const ZINC_RAMP = ["#d4d4d8", "#a1a1aa", "#52525b", "#18181b"] as const;
const ZINC_EMPTY = "#f4f4f5";

interface ActivityInsightsPanelProps {
  userDetail: UserPerformanceDetailResponse;
}

/** Longest + trailing run of consecutive days with any activity, newest day last. */
const computeStreaks = (days: { total: number }[]) => {
  let longest = 0;
  let running = 0;
  for (const day of days) {
    running = day.total > 0 ? running + 1 : 0;
    longest = Math.max(longest, running);
  }
  let current = 0;
  for (let i = days.length - 1; i >= 0 && days[i].total > 0; i--) current++;
  return { current, longest };
};

export const ActivityInsightsPanel: React.FC<ActivityInsightsPanelProps> = ({
  userDetail,
}) => {
  const days = useMemo(
    () =>
      [...userDetail.activityTrend]
        .sort((a, b) => dayjs(a.date).diff(dayjs(b.date)))
        .map((t) => ({ date: t.date, total: t.orderActions + t.productAdjustments })),
    [userDetail.activityTrend],
  );

  const { current: currentStreak, longest: longestStreak } = useMemo(
    () => computeStreaks(days),
    [days],
  );

  const mostActiveDay = useMemo(
    () => days.reduce<(typeof days)[number] | null>(
      (best, day) => (!best || day.total > best.total ? day : best),
      null,
    ),
    [days],
  );

  const averagePerDay = days.length
    ? days.reduce((sum, d) => sum + d.total, 0) / days.length
    : 0;

  const pillDays: ActivityPillDay[] = days.map((d) => ({ date: d.date, count: d.total }));

  const topOperations = useMemo(
    () =>
      [...userDetail.orderOperations.breakdown]
        .sort((a, b) => b.count - a.count)
        .slice(0, 4),
    [userDetail.orderOperations.breakdown],
  );
  const maxOperationCount = topOperations[0]?.count ?? 0;

  return (
    <div className='space-y-4'>
      {/* Streak */}
      <Card className='border-border'>
        <CardContent className='p-4'>
          <div className='flex items-center gap-3'>
            <div className='flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-orange-500/10 text-orange-500'>
              <Flame className='h-5 w-5' />
            </div>
            <div className='min-w-0'>
              <p className='text-2xl font-semibold leading-none tabular-nums text-foreground'>
                {currentStreak}
                <span className='ml-1 text-sm font-normal text-muted-foreground'>
                  day{currentStreak === 1 ? "" : "s"}
                </span>
              </p>
              <p className='mt-1 text-xs text-muted-foreground'>
                Current streak · best {longestStreak} day{longestStreak === 1 ? "" : "s"}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Rhythm */}
      <Card className='border-border'>
        <CardHeader className='p-4 pb-2'>
          <CardTitle className='flex items-center gap-2 text-sm text-foreground'>
            <Gauge className='h-4 w-4 text-muted-foreground' />
            Activity rhythm
          </CardTitle>
          <CardDescription>How your effort is spread out</CardDescription>
        </CardHeader>
        <CardContent className='p-4 pt-0 space-y-3'>
          {pillDays.length === 0 ? (
            <p className='text-sm text-muted-foreground'>No activity in this period</p>
          ) : (
            <>
              <ActivityPillGrid
                days={pillDays}
                totalDays={63}
                showDayLabels={false}
                showLegend={false}
                colorRamp={ZINC_RAMP}
                emptyColor={ZINC_EMPTY}
                labelClassName='text-muted-foreground'
                tooltipClassName='bg-zinc-900 text-white text-xs rounded-md border border-white/10 shadow-none'
              />
              <div className='grid grid-cols-2 gap-3 border-t border-border pt-3'>
                <div>
                  <p className='text-base font-semibold tabular-nums text-foreground'>
                    {averagePerDay.toFixed(1)}
                  </p>
                  <p className='text-[11px] text-muted-foreground'>Ops / day avg</p>
                </div>
                <div>
                  <p className='text-base font-semibold tabular-nums text-foreground'>
                    {mostActiveDay ? dayjs(mostActiveDay.date).format("MMM D") : "—"}
                  </p>
                  <p className='text-[11px] text-muted-foreground'>
                    Busiest day{mostActiveDay ? ` · ${mostActiveDay.total} ops` : ""}
                  </p>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Top operations */}
      {topOperations.length > 0 && (
        <Card className='border-border'>
          <CardHeader className='p-4 pb-2'>
            <CardTitle className='flex items-center gap-2 text-sm text-foreground'>
              <ListOrdered className='h-4 w-4 text-muted-foreground' />
              Top operations
            </CardTitle>
            <CardDescription>Your most frequent actions</CardDescription>
          </CardHeader>
          <CardContent className='p-4 pt-0 space-y-3'>
            {topOperations.map((op) => (
              <div key={op.operation}>
                <div className='mb-1 flex items-center justify-between text-xs'>
                  <span className='truncate capitalize text-foreground'>
                    {op.operation.replace(/_/g, " ")}
                  </span>
                  <span className='shrink-0 font-semibold tabular-nums text-violet-600'>
                    {op.count}
                  </span>
                </div>
                <div className='h-1.5 w-full overflow-hidden rounded-full bg-muted'>
                  <div
                    className='h-full rounded-full bg-violet-500'
                    style={{
                      width: `${maxOperationCount ? (op.count / maxOperationCount) * 100 : 0}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
