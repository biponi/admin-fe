// ============================================
// FILE: pages/ReportPage.tsx
// ============================================
import React, { useState, useEffect } from "react";
import { Button } from "../../components/ui/button";
import { Calendar } from "../../components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "../../components/ui/popover";
import { OTPVerificationDialog } from "../../components/OTPVerificationDialog";
import {
  getSalesOverview,
  getSalesTrend,
  getCustomerInsights,
  getProductPerformance,
  getOrderFulfillment,
  getPaymentMethodBreakdown,
  exportReportCSV,
  exportReportPDF,
} from "../../api/report";
import { CalendarIcon, BarChart3, Users } from "lucide-react";
import { format, startOfDay, endOfDay } from "date-fns";
import { cn } from "../../lib/utils";
import { toast } from "react-hot-toast";
import useLoginAuth from "../auth/hooks/useLoginAuth";
import { DateRangePicker } from "../../coreComponents/DateRangePicker";
import { DateRange } from "react-day-picker";
import MainView from "../../coreComponents/mainView";
import { PageLoader } from "@/components/loaders";

// Import report components
import SalesOverviewCard from "./SalesOverviewCard";
import SalesTrendChart from "./SalesTrendChart";
import CustomerInsightsCard from "./CustomerInsightsCard";
import ProductPerformanceCard from "./ProductPerformanceCard";
import OrderFulfillmentCard from "./OrderFulfillmentCard";
import PaymentMethodsCard from "./PaymentMethodsCard";
import GeographicDistributionCard from "./GeographicDistributionCard";
import { Badge } from "../../components/ui/badge";

const ReportPage = ({ activeUsers }: { activeUsers: number }) => {
  const { user } = useLoginAuth();
  const [dateMode, setDateMode] = useState<"single" | "range">("range");
  const [dateRange, setDateRange] = useState<{ from: Date; to: Date }>({
    from: startOfDay(new Date(new Date().setDate(new Date().getDate() - 30))),
    to: endOfDay(new Date()),
  });

  const [salesOverview, setSalesOverview] = useState<any>(null);
  const [salesTrend, setSalesTrend] = useState<any>(null);
  const [customerInsights, setCustomerInsights] = useState<any>(null);
  const [productPerformance, setProductPerformance] = useState<any>(null);
  const [orderFulfillment, setOrderFulfillment] = useState<any>(null);
  const [paymentMethods, setPaymentMethods] = useState<any>(null);
  const [productPage, setProductPage] = useState(1);
  const [isChangingPage, setIsChangingPage] = useState(false);

  const [isLoadingReports, setIsLoadingReports] = useState(false);
  const [showOTPDialog, setShowOTPDialog] = useState(false);
  const [downloadAction, setDownloadAction] = useState<{
    type: "csv" | "pdf";
    reportType?: string;
  } | null>(null);

  // Fetch reports when date range changes
  useEffect(() => {
    if (dateRange.from && dateRange.to) {
      setProductPage(1);
      fetchAllReports();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateRange]);

  const formatLocalDateTime = (date: Date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    const hours = String(date.getHours()).padStart(2, "0");
    const minutes = String(date.getMinutes()).padStart(2, "0");
    const seconds = String(date.getSeconds()).padStart(2, "0");
    return `${year}-${month}-${day}T${hours}:${minutes}:${seconds}`;
  };

  const fetchAllReports = async () => {
    setIsLoadingReports(true);
    const startDate = formatLocalDateTime(dateRange?.from);
    const endDate = formatLocalDateTime(dateRange?.to);

    try {
      const [overview, trend, customer, product, fulfillment, payment] =
        await Promise.all([
          getSalesOverview(startDate, endDate),
          getSalesTrend(startDate, endDate, "day"),
          getCustomerInsights(startDate, endDate),
          getProductPerformance(startDate, endDate, productPage),
          getOrderFulfillment(startDate, endDate),
          getPaymentMethodBreakdown(startDate, endDate),
        ]);

      if (overview.success) setSalesOverview(overview.data);
      if (trend.success) setSalesTrend(trend.data);
      if (customer.success) setCustomerInsights(customer.data);
      if (product.success) setProductPerformance(product.data);
      if (fulfillment.success) setOrderFulfillment(fulfillment.data);
      if (payment.success) setPaymentMethods(payment.data);
    } catch (error) {
      console.error("Error fetching reports:", error);
      toast.error("Failed to fetch reports");
    } finally {
      setIsLoadingReports(false);
    }
  };

  const handleProductPageChange = async (page: number) => {
    setProductPage(page);
    setIsChangingPage(true);
    const startDate = formatLocalDateTime(dateRange?.from);
    const endDate = formatLocalDateTime(dateRange?.to);
    try {
      const product = await getProductPerformance(startDate, endDate, page);
      if (product.success) setProductPerformance(product.data);
    } catch (error) {
      console.error("Error fetching product performance:", error);
      toast.error("Failed to fetch product performance");
    } finally {
      setIsChangingPage(false);
    }
  };

  const handleDownloadRequest = (type: "csv" | "pdf") => {
    setDownloadAction({ type });
    // Download directly without OTP verification
    handleDownloadAfterVerification();
  };

  const handleDownloadAfterVerification = async () => {
    if (!downloadAction) return;

    const startDate = format(dateRange.from, "yyyy-MM-dd");
    const endDate = format(dateRange.to, "yyyy-MM-dd");

    try {
      let response;
      if (downloadAction.type === "csv") {
        response = await exportReportCSV(startDate, endDate);
      } else {
        response = await exportReportPDF(startDate, endDate);
      }

      if (response.success && response.data) {
        const blob = new Blob([response.data], {
          type: downloadAction.type === "csv" ? "text/csv" : "application/pdf",
        });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `orders_export_${startDate}_to_${endDate}.${downloadAction.type}`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        toast.success(
          `Report downloaded successfully as ${downloadAction.type.toUpperCase()}`
        );
      } else {
        toast.error(response.error || "Failed to download report");
      }
    } catch (error) {
      console.error("Error downloading report:", error);
      toast.error("Failed to download report");
    } finally {
      setDownloadAction(null);
    }
  };

  return (
    <MainView title="Reports & Analytics">
      <div className="min-h-screen bg-slate-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
          {/* Header */}
          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-600 shadow-sm shadow-indigo-200">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-semibold text-slate-900 leading-tight">
                  Reports & Analytics
                </h1>
                <p className="text-sm text-slate-500 mt-0.5">
                  Comprehensive business insights and performance metrics
                </p>
              </div>
            </div>

            {/* Active Users Badge */}
            <Badge
              variant="secondary"
              className="px-3 py-1.5 text-sm font-semibold bg-indigo-50 border border-indigo-200 text-indigo-700">
              <div className="inline-flex items-center gap-2">
                <div className="rounded-full bg-indigo-600 animate-pulse w-2 h-2" />
                <Users className="h-3.5 w-3.5" />
                {activeUsers} Active Users
              </div>
            </Badge>
          </div>

          {/* Date Range Picker */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white rounded-xl border border-slate-100 shadow-sm p-4">
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center bg-slate-100 p-1 rounded-lg">
                <Button
                  variant={dateMode === "single" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => {
                    setDateMode("single");
                    const today = new Date();
                    setDateRange({
                      from: startOfDay(today),
                      to: endOfDay(today),
                    });
                  }}
                  className={`rounded-md transition-all duration-200 ${
                    dateMode === "single"
                      ? "bg-white shadow-sm text-indigo-600"
                      : "hover:bg-white/50 text-slate-600"
                  }`}>
                  Single Date
                </Button>
                <Button
                  variant={dateMode === "range" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setDateMode("range")}
                  className={`rounded-md transition-all duration-200 ${
                    dateMode === "range"
                      ? "bg-white shadow-sm text-indigo-600"
                      : "hover:bg-white/50 text-slate-600"
                  }`}>
                  Date Range
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2">
              {dateMode === "single" ? (
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "justify-start text-left font-normal min-w-[280px] border-slate-200",
                        !dateRange && "text-slate-400"
                      )}>
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {dateRange.from ? (
                        format(dateRange.from, "LLL dd, y")
                      ) : (
                        <span>Pick a date</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="end">
                    <Calendar
                      mode="single"
                      selected={dateRange.from}
                      onSelect={(date: Date | undefined) => {
                        if (date) {
                          setDateRange({
                            from: startOfDay(date),
                            to: endOfDay(date),
                          });
                        }
                      }}
                      numberOfMonths={1}
                    />
                  </PopoverContent>
                </Popover>
              ) : (
                <DateRangePicker
                  key={dateMode}
                  initialDateFrom={dateRange.from}
                  initialDateTo={dateRange.to}
                  showCompare={false}
                  onUpdate={(values: {
                    range: DateRange;
                    rangeCompare?: DateRange | undefined;
                  }) => {
                    setDateRange({
                      from: startOfDay(values.range.from || new Date()),
                      to: endOfDay(values.range.to || new Date()),
                    });
                  }}
                />
              )}
            </div>
          </div>

          {/* Loading State */}
          {isLoadingReports && (
            <PageLoader domain='analytics' text='Loading Reports' />
          )}

          {/* Reports Grid */}
          {!isLoadingReports && (
            <div className="space-y-6">
              {/* Sales Overview */}
              {salesOverview && (
                <SalesOverviewCard
                  data={salesOverview}
                  duration={`${format(dateRange.from, "MMM dd")} -
                      ${format(dateRange.to, "MMM dd")}`}
                  onDownload={() => handleDownloadRequest("csv")}
                />
              )}

              {/* Sales Trend Chart */}
              {salesTrend && (
                <SalesTrendChart
                  data={salesTrend}
                  onDownload={() => handleDownloadRequest("pdf")}
                />
              )}

              {/* Two Column Layout */}
              <div className="grid gap-6 lg:grid-cols-2">
                {/* Customer Insights */}
                {customerInsights && (
                  <CustomerInsightsCard
                    data={customerInsights}
                    onDownload={() => handleDownloadRequest("csv")}
                  />
                )}

                {/* Payment Methods */}
                {paymentMethods && (
                  <PaymentMethodsCard
                    data={paymentMethods}
                    onDownload={() => handleDownloadRequest("pdf")}
                  />
                )}
              </div>

              {/* Order Fulfillment */}
              {orderFulfillment && (
                <OrderFulfillmentCard
                  data={orderFulfillment}
                  onDownload={() => handleDownloadRequest("pdf")}
                />
              )}

              {/* Geographic Distribution */}
              {customerInsights?.geographicDistribution && (
                <GeographicDistributionCard
                  duration={`${format(dateRange.from, "MMM dd")} -
                      ${format(dateRange.to, "MMM dd")}`}
                  data={customerInsights.geographicDistribution}
                  onDownload={() => handleDownloadRequest("csv")}
                />
              )}

              {/* Product Performance */}
              {productPerformance && (
                <ProductPerformanceCard
                  data={productPerformance}
                  page={productPage}
                  onPageChange={handleProductPageChange}
                  isLoadingPage={isChangingPage}
                  onDownload={() => handleDownloadRequest("csv")}
                />
              )}
            </div>
          )}
        </div>
      </div>

      {/* OTP Verification Dialog */}
      {user?.email && (
        <OTPVerificationDialog
          open={showOTPDialog}
          onOpenChange={(val) => setShowOTPDialog(val)}
          mobile_number={user.mobile_number || ""}
          email={user.email || ""}
          purpose="account_verification"
          title="Verify to Download Report"
          description="For security purposes, please verify your phone number to download the report"
          onVerificationSuccess={handleDownloadAfterVerification}
          autoSendOnMount={true}
        />
      )}
    </MainView>
  );
};

export default ReportPage;
