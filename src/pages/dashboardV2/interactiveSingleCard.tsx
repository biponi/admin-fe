"use client";

import { useMemo, useState } from "react";
import { Area, AreaChart, CartesianGrid, XAxis, YAxis } from "recharts";
import {
  ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../../components/ui/chart";
import { useIsDarkMode } from "@/hooks/use-dark-mode";
import { pillClass, useDashboardTheme } from "./dashboardTheme";

const STATUS_COLORS: Record<string, string> = {
  processing: "#F2A992",
  completed: "#E1573F",
  shipped: "#C98A76",
  cancel: "#9A9A98",
  failed: "#1A1A1A",
  delete: "#D9D7D4",
};

// "failed" flips from near-black to near-white in dark mode — the light
// variant would be invisible against the dark chart panel otherwise.
// Others just brighten slightly for pop against the darker background.
const STATUS_COLORS_DARK: Record<string, string> = {
  processing: "#F2A992",
  completed: "#F2785E",
  shipped: "#D9A48E",
  cancel: "#A6A6A6",
  failed: "#FAFAFA",
  delete: "#D9D7D4",
};

const STATUS_LABELS: Record<string, string> = {
  processing: "Processing: ",
  completed: "Completed: ",
  shipped: "Shipped: ",
  cancel: "Cancelled: ",
  failed: "Failed: ",
  delete: "Deleted: ",
};

const STATUS_KEYS = Object.keys(STATUS_COLORS);

interface Props {
  title: string;
  subTitle: string;
  data: any[];
}

/**
 * Order-status daily timeline in the reference design language: compact
 * smooth area chart with white status filter pills (All / Processing / …)
 * toggling which series render. Replaces the previous single hardcoded
 * gradient defs block (which repeated the same `fillMobile` id six times).
 */
const InteractiveSingleCardComponent: React.FC<Props> = ({
  title,
  subTitle,
  data,
}) => {
  const theme = useDashboardTheme();
  const isDark = useIsDarkMode();
  const statusColors = isDark ? STATUS_COLORS_DARK : STATUS_COLORS;

  const availableStatuses = useMemo(() => {
    if (!data?.length) return [];
    return STATUS_KEYS.filter((key) =>
      data.some((row) => Number(row[key] ?? 0) > 0)
    );
  }, [data]);

  const [selected, setSelected] = useState<string>("all");

  const activeStatuses =
    selected === "all"
      ? availableStatuses
      : availableStatuses.filter((s) => s === selected);

  const chartConfig = useMemo(
    () =>
      Object.fromEntries(
        STATUS_KEYS.map((key) => [
          key,
          { label: STATUS_LABELS[key], color: statusColors[key] },
        ]),
      ) satisfies ChartConfig,
    [statusColors],
  );

  return (
    <div className='bg-[#EFEDEB] dark:bg-[#1A1A1A] rounded-3xl p-4 sm:p-5 flex flex-col gap-3 h-full'>
      <div className='min-w-0'>
        <p className='text-base font-semibold text-[#1A1A1A] dark:text-[#FAFAFA]'>{title}</p>
        <p className='text-xs text-[#9A9A98] dark:text-[#A6A6A6] mt-0.5 truncate'>{subTitle}</p>
      </div>

      <div className='flex items-center gap-2 flex-wrap'>
        <button
          onClick={() => setSelected("all")}
          className={`${pillClass} px-3 h-7 text-xs font-medium transition-colors ${
            selected === "all"
              ? "bg-[#111111] text-white dark:bg-[#FAFAFA] dark:text-[#111111]"
              : "text-[#1A1A1A] dark:text-[#FAFAFA] hover:bg-[#F7D9D2]/50 dark:hover:bg-[#2E1912]/50"
          }`}>
          All
        </button>
        {availableStatuses.map((status) => (
          <button
            key={status}
            onClick={() => setSelected(status)}
            className={`${pillClass} px-3 h-7 text-xs font-medium capitalize transition-colors ${
              selected === status
                ? "bg-[#111111] text-white dark:bg-[#FAFAFA] dark:text-[#111111]"
                : "text-[#1A1A1A] dark:text-[#FAFAFA] hover:bg-[#F7D9D2]/50 dark:hover:bg-[#2E1912]/50"
            }`}>
            {status}
          </button>
        ))}
      </div>

      <div className='bg-background rounded-2xl p-2 sm:p-3'>
        <ChartContainer
          config={chartConfig}
          className='aspect-auto h-[190px] sm:h-[220px] w-full'>
          <AreaChart data={data}>
            <CartesianGrid vertical={false} stroke={theme.tileBg} />
            <XAxis
              dataKey='_id'
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              minTickGap={32}
              tick={{ fill: theme.label, fontSize: 12 }}
              tickFormatter={(value) => {
                const date = new Date(value);
                return date.toLocaleDateString("en-US", {
                  month: "short",
                  day: "numeric",
                });
              }}
            />
            <YAxis
              width={32}
              tickLine={false}
              axisLine={false}
              tick={{ fill: theme.label, fontSize: 11 }}
              allowDecimals={false}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  labelFormatter={(value) =>
                    new Date(value).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                    })
                  }
                  indicator='dot'
                />
              }
            />
            {activeStatuses.map((status) => (
              <Area
                key={status}
                dataKey={status}
                type='monotone'
                fill={statusColors[status]}
                fillOpacity={0.15}
                stroke={statusColors[status]}
                strokeWidth={2}
                dot={false}
              />
            ))}
          </AreaChart>
        </ChartContainer>
      </div>
    </div>
  );
};

export default InteractiveSingleCardComponent;
