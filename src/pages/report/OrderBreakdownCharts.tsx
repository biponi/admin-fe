"use client";

import React, { useState, useMemo } from "react";
import {
  ChartConfig,
  ChartContainer,
  ChartStyle,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "../../components/ui/chart";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../../components/ui/dialog";
import { Button } from "../../components/ui/button";
import {
  PieChart,
  Pie,
  Bar,
  BarChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Label,
  Sector,
} from "recharts";
import { PieSectorDataItem } from "recharts/types/polar/Pie";
import {
  TrendingUp,
  Info,
  DollarSign,
  ShoppingCart,
  PieChartIcon,
  Package,
  CheckCircle,
  Truck,
  XCircle,
  Clock,
} from "lucide-react";
import StatusBreakdownChart from "./StatusBreakdownChart";

interface StatusCount {
  count: number;
  percentage: number;
}

const COLORS_SECONDARY = [
  "#6366f1",
  "#8b5cf6",
  "#ec4899",
  "#f59e0b",
  "#10b981",
  "#ef4444",
];

interface StatusDistribution {
  processing: StatusCount;
  completed: StatusCount;
  shipped: StatusCount;
  pending: StatusCount;
  cancelled: StatusCount;
  failed: StatusCount;
}

interface OrderBreakdown {
  totalOrders: number;
  createdBy: string;
  subtotal: number;
  revenue: number;
  statusDistribution: StatusDistribution;
  percentageOfTotal: number;
}

interface OrderBreakdownChartsProps {
  data: OrderBreakdown[];
  duration: string;
  chartData: chartDataType[];
}

const COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

type chartDataType = {
  status: string;
  orders: number;
  amount: number;
};

const OrderBreakdownCharts: React.FC<OrderBreakdownChartsProps> = ({
  data,
  duration = "",
  chartData = [],
}) => {
  const [selectedCreator, setSelectedCreator] = useState(
    data[0]?.createdBy || "",
  );
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Generate dynamic chart config
  const chartConfig = useMemo(() => {
    const config: ChartConfig = {
      orders: { label: "Orders" },
      revenue: { label: "Revenue" },
    };

    data.forEach((item, index) => {
      const key = item.createdBy.toLowerCase().replace(/\s+/g, "_");
      config[key] = {
        label: item.createdBy,
        color: COLORS[index % COLORS.length],
      };
    });

    return config;
  }, [data]);

  // Prepare pie chart data
  const ordersPieData = useMemo(
    () =>
      data.map((item, index) => ({
        name: item.createdBy,
        value: item.totalOrders,
        percentage: item.percentageOfTotal,
        fill: COLORS[index % COLORS.length],
      })),
    [data],
  );

  const revenuePieData = useMemo(
    () =>
      data.map((item, index) => ({
        name: item.createdBy,
        value: item.revenue,
        percentage: item.percentageOfTotal,
        fill: COLORS[index % COLORS.length],
      })),
    [data],
  );

  // Get active creator index
  const activeIndex = useMemo(
    () => data.findIndex((item) => item.createdBy === selectedCreator),
    [data, selectedCreator],
  );

  const creators = useMemo(() => data.map((item) => item.createdBy), [data]);

  // Status distribution for stacked bar chart
  const statusChartConfig = {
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
    pending: {
      label: "Pending",
      color: "#f59e0b", // amber-500
    },
    cancelled: {
      label: "Cancelled",
      color: "#ef4444", // red-500
    },
    failed: {
      label: "Failed",
      color: "#64748b", // slate-500
    },
  } satisfies ChartConfig;

  const statusBarData = data.map((item) => ({
    creator:
      item.createdBy.length > 15
        ? item.createdBy.substring(0, 15) + "..."
        : item.createdBy,
    fullName: item.createdBy,
    processing: item.statusDistribution.processing.count,
    shipped: item.statusDistribution.shipped.count,
    completed: item.statusDistribution.completed.count,
    pending: item.statusDistribution.pending.count,
    cancelled: item.statusDistribution.cancelled.count,
    failed: item.statusDistribution.failed.count,
    totalOrders: item.totalOrders,
  }));

  const formatCurrency = (value: number) => {
    if (value >= 1000000) return `৳${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `৳${(value / 1000).toFixed(0)}K`;
    return `৳${value}`;
  };

  const formatNumber = (value: number) => {
    if (value >= 1000000) return `${(value / 1000000).toFixed(1)}M`;
    if (value >= 1000) return `${(value / 1000).toFixed(1)}K`;
    return value.toLocaleString();
  };

  const StatusBadge: React.FC<{
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    count: number | string;
    percentage: number | string;
    color?: string;
    bgColor?: string;
  }> = ({ icon: Icon, label, count, percentage, color, bgColor }) => (
    <div className='flex items-center justify-between p-2 rounded-lg bg-muted/50 hover:bg-muted/50 transition-colors group'>
      <div className='flex items-center gap-2'>
        <div className={`p-1.5 rounded-md ${bgColor}`}>
          <Icon className={`w-3.5 h-3.5 ${color}`} />
        </div>
        <span className='text-xs font-medium text-muted-foreground'>{label}</span>
      </div>
      <div className='flex items-center gap-2'>
        <span className='text-sm font-bold text-foreground'>{count}</span>
        <span className='text-xs text-muted-foreground font-medium'>
          {percentage}%
        </span>
      </div>
    </div>
  );

  const OrderCreatorCard = ({ item, index }: { item: any; index: number }) => {
    const statusConfig = {
      processing: {
        icon: Clock,
        label: "Processing",
        color: "text-indigo-600",
        bgColor: "bg-indigo-50",
      },
      shipped: {
        icon: Truck,
        label: "Shipped",
        color: "text-violet-600",
        bgColor: "bg-violet-50",
      },
      completed: {
        icon: CheckCircle,
        label: "Completed",
        color: "text-emerald-600",
        bgColor: "bg-emerald-50",
      },
      cancelled: {
        icon: XCircle,
        label: "Cancelled",
        color: "text-rose-600",
        bgColor: "bg-rose-50",
      },
    };

    return (
      <div className='group relative bg-background rounded-xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-border'>
        {/* Gradient Header */}
        <div
          className='h-2 w-full'
          style={{
            background: `linear-gradient(90deg, ${
              COLORS_SECONDARY[index % COLORS_SECONDARY.length]
            }, ${COLORS_SECONDARY[(index + 1) % COLORS_SECONDARY.length]})`,
          }}
        />

        {/* Card Content */}
        <div className='p-6'>
          {/* Header Section */}
          <div className='flex items-start justify-between mb-6'>
            <div className='flex items-center gap-3'>
              <div
                className='w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-lg'
                style={{
                  backgroundColor:
                    COLORS_SECONDARY[index % COLORS_SECONDARY.length],
                }}>
                {item.createdBy.charAt(0).toUpperCase()}
              </div>
              <div>
                <h3 className='text-lg font-bold text-foreground capitalize'>
                  {item.createdBy}
                </h3>
                <div className='flex items-center gap-2 mt-1'>
                  <div className='flex items-center gap-1'>
                    <TrendingUp className='w-3.5 h-3.5 text-emerald-500' />
                    <span className='text-sm font-semibold text-emerald-600'>
                      {item.percentageOfTotal.toFixed(1)}%
                    </span>
                  </div>
                  <span className='text-xs text-muted-foreground'>
                    of total orders
                  </span>
                </div>
              </div>
            </div>

            {/* Order Count Badge */}
            <div className='text-right'>
              <div className='flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-br from-indigo-50 to-indigo-100 rounded-lg'>
                <Package className='w-4 h-4 text-indigo-600' />
                <span className='text-2xl font-bold text-indigo-600'>
                  {item.totalOrders.toLocaleString()}
                </span>
              </div>
              <span className='text-xs text-muted-foreground mt-1 block'>orders</span>
            </div>
          </div>

          {/* Revenue Section */}
          <div className='grid grid-cols-2 gap-4 mb-6'>
            <div className='p-4 bg-gradient-to-br from-emerald-50 to-emerald-50 rounded-xl border border-emerald-100'>
              <p className='text-xs font-medium text-emerald-700 mb-1'>
                Revenue
              </p>
              <p className='text-2xl font-bold text-emerald-600'>
                {formatCurrency(item.revenue)}
              </p>
            </div>
            <div className='p-4 bg-muted rounded-xl border border-border'>
              <p className='text-xs font-medium text-muted-foreground mb-1'>
                Subtotal
              </p>
              <p className='text-2xl font-bold text-foreground'>
                {formatCurrency(item.subtotal)}
              </p>
            </div>
          </div>

          {/* Status Breakdown */}
          <div>
            <div className='flex items-center justify-between mb-3'>
              <h4 className='text-sm font-semibold text-foreground'>
                Status Distribution
              </h4>
              <div className='h-px flex-1 bg-gradient-to-r from-border to-transparent ml-3' />
            </div>
            <div className='grid grid-cols-2 gap-2'>
              {Object.entries(statusConfig).map(([key, config]) => (
                <StatusBadge
                  key={key}
                  icon={config.icon}
                  label={config.label}
                  count={item.statusDistribution[key].count}
                  percentage={item.statusDistribution[key].percentage.toFixed(
                    1,
                  )}
                  color={config.color}
                  bgColor={config.bgColor}
                />
              ))}
            </div>
          </div>

          {/* Progress Bar */}
          <div className='mt-6 pt-4 border-t border-border'>
            <div className='flex items-center justify-between text-xs mb-2'>
              <span className='text-muted-foreground font-medium'>
                Completion Rate
              </span>
              <span className='text-foreground font-bold'>
                {item.statusDistribution.completed.percentage.toFixed(1)}%
              </span>
            </div>
            <div className='w-full h-2 bg-muted rounded-full overflow-hidden'>
              <div
                className='h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all duration-500'
                style={{
                  width: `${item.statusDistribution.completed.percentage}%`,
                }}
              />
            </div>
          </div>
        </div>

        {/* Hover Effect Overlay */}
        <div className='absolute inset-0 bg-gradient-to-br from-transparent to-muted/50 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none' />
      </div>
    );
  };

  return (
    <div className='grid grid-cols-1 md:grid-cols-3 gap-4 md:mt-2'>
      <StatusBreakdownChart chartData={chartData} duration={duration} />

      {/* Main Card with Pie Charts */}
      <div className='bg-background rounded-xl border border-border shadow-sm overflow-hidden md:col-span-2'>
        {/* Header */}
        <div className='p-5 border-b border-border'>
          <div className='flex flex-col md:flex-row items-start justify-between'>
            <div>
              <h3 className='text-lg font-semibold text-foreground flex items-center gap-2'>
                <PieChartIcon className='h-5 w-5' />
                Order Source Chart
              </h3>
              <p className='text-sm text-muted-foreground mt-1'>{duration}</p>
            </div>
            <div className='flex gap-2'>
              <Select
                value={selectedCreator}
                onValueChange={setSelectedCreator}>
                <SelectTrigger
                  className='h-8 w-[160px] rounded-lg border-border'
                  aria-label='Select creator'>
                  <SelectValue placeholder='Select creator' />
                </SelectTrigger>
                <SelectContent align='end' className='rounded-xl'>
                  {creators.map((creator, index) => (
                    <SelectItem
                      key={creator}
                      value={creator}
                      className='rounded-lg [&_span]:flex'>
                      <div className='flex items-center gap-2 text-xs'>
                        <span
                          className='flex h-3 w-3 shrink-0 rounded-sm'
                          style={{
                            backgroundColor: COLORS[index % COLORS.length],
                          }}
                        />
                        {creator}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                  <Button variant='outline' size='sm'>
                    <Info className='h-4 w-4' />
                  </Button>
                </DialogTrigger>
                <DialogContent className='max-w-4xl max-h-[80vh] overflow-y-auto'>
                  <DialogHeader>
                    <DialogTitle>Order Source Performance Details</DialogTitle>
                    <DialogDescription>
                      Complete breakdown of orders and revenue by order source's
                    </DialogDescription>
                  </DialogHeader>
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4 mt-4'>
                    {data.map((item, index) => (
                      <OrderCreatorCard key={index} item={item} index={index} />
                    ))}
                  </div>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>

        {/* Content - Pie Charts */}
        <div className='p-5 grid grid-cols-1 md:grid-cols-2 gap-4'>
          {/* Orders Pie Chart */}
          <div className='bg-muted rounded-lg p-4' data-chart='orders-pie'>
            <ChartStyle id='orders-pie' config={chartConfig} />
            <div className='mb-4'>
              <h4 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                <ShoppingCart className='h-5 w-5' />
                Orders Distribution
              </h4>
              <p className='text-xs text-muted-foreground mt-1'>
                Orders breakdown by creator
              </p>
            </div>
            <ChartContainer
              id='orders-pie'
              config={chartConfig}
              className='mx-auto aspect-square w-full max-w-[300px]'>
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={ordersPieData}
                  dataKey='value'
                  nameKey='name'
                  innerRadius={60}
                  strokeWidth={5}
                  activeIndex={activeIndex}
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
                              {formatNumber(
                                ordersPieData[activeIndex]?.value || 0,
                              )}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 24}
                              className='fill-slate-500 text-sm'>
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

          {/* Revenue Pie Chart */}
          <div className='bg-muted rounded-lg p-4' data-chart='revenue-pie'>
            <ChartStyle id='revenue-pie' config={chartConfig} />
            <div className='mb-4'>
              <h4 className='text-sm font-semibold text-foreground flex items-center gap-2'>
                <DollarSign className='h-5 w-5' />
                Potential Revenue Distribution
              </h4>
              <p className='text-xs text-muted-foreground mt-1'>
                Revenue breakdown by creator
              </p>
            </div>
            <ChartContainer
              id='revenue-pie'
              config={chartConfig}
              className='mx-auto aspect-square w-full max-w-[300px]'>
              <PieChart>
                <ChartTooltip
                  cursor={false}
                  content={<ChartTooltipContent hideLabel />}
                />
                <Pie
                  data={revenuePieData}
                  dataKey='value'
                  nameKey='name'
                  innerRadius={60}
                  strokeWidth={5}
                  activeIndex={activeIndex}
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
                              className='fill-slate-900 text-2xl font-bold'>
                              {formatCurrency(
                                revenuePieData[activeIndex]?.value || 0,
                              )}
                            </tspan>
                            <tspan
                              x={viewBox.cx}
                              y={(viewBox.cy || 0) + 24}
                              className='fill-slate-500 text-sm'>
                              Revenue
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
        </div>
      </div>

      {/* Status Distribution Bar Chart - Full Width */}
      <div className='bg-background rounded-xl border border-border shadow-sm overflow-hidden md:col-span-3'>
        {/* Header */}
        <div className='p-5 border-b border-border'>
          <h3 className='text-lg font-semibold text-foreground flex items-center gap-2'>
            <TrendingUp className='h-5 w-5' />
            Order Status Distribution
          </h3>
          <p className='text-sm text-muted-foreground mt-1'>
            Breakdown of order statuses by each creator
          </p>
        </div>

        {/* Content */}
        <div className='p-5'>
          <ChartContainer
            config={statusChartConfig}
            className='max-h-[450px] w-full'>
            <BarChart data={statusBarData} margin={{ left: 20, right: 20 }}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey='creator'
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                textAnchor='end'
                height={80}
                fontSize={14}
                tick={{ fill: "#64748b" }}
              />
              <YAxis tickLine={false} axisLine={false} />
              <ChartTooltip
                cursor={false}
                content={
                  <ChartTooltipContent
                    indicator='dashed'
                    labelFormatter={(_, payload) => {
                      if (payload && payload.length > 0) {
                        return payload[0].payload.fullName;
                      }
                      return "";
                    }}
                  />
                }
              />
              <ChartLegend content={<ChartLegendContent />} />
              <Bar
                dataKey='processing'
                fill='var(--color-processing)'
                radius={5}
              />
              <Bar dataKey='shipped' fill='var(--color-shipped)' radius={5} />
              <Bar
                dataKey='completed'
                fill='var(--color-completed)'
                radius={5}
              />
              <Bar dataKey='pending' fill='var(--color-pending)' radius={5} />
              <Bar
                dataKey='cancelled'
                fill='var(--color-cancelled)'
                radius={5}
              />
              <Bar dataKey='failed' fill='var(--color-failed)' radius={5} />
            </BarChart>
          </ChartContainer>

          {/* Summary Stats */}
          <div className='mt-4 grid grid-cols-3 gap-4 border-t border-border pt-4'>
            <div className='text-center'>
              <p className='text-xs text-muted-foreground'>Total Orders</p>
              <p className='text-lg font-bold text-foreground'>
                {data
                  .reduce((sum, item) => sum + item.totalOrders, 0)
                  .toLocaleString()}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-xs text-muted-foreground'>Total Revenue</p>
              <p className='text-lg font-bold text-foreground'>
                {formatCurrency(
                  data.reduce((sum, item) => sum + item.revenue, 0),
                )}
              </p>
            </div>
            <div className='text-center'>
              <p className='text-xs text-muted-foreground'>Avg Order Value</p>
              <p className='text-lg font-bold text-foreground'>
                {formatCurrency(
                  data.reduce((sum, item) => sum + item.revenue, 0) /
                    data.reduce((sum, item) => sum + item.totalOrders, 0),
                )}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBreakdownCharts;
