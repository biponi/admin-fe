import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import MainView from "../../../coreComponents/mainView";
import { Input } from "../../../components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../../components/ui/table";
import { Badge } from "../../../components/ui/badge";
import {
  MobilePage,
  MobileFab,
  MobileStatRow,
  MobileStatTile,
  MobileFilterSheet,
  MobileFilterTrigger,
  MobileListCard,
  MobileStaggeredList,
  MobileEmptyState,
  MobileActionSheet,
  MobileSkeletonList,
} from "../../../components/mobile";
import { PageHeader } from "../../../components/PageHeader";
import { PageLoader } from "../../../components/loaders";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Power,
  Ticket,
  ChevronRight,
  Percent,
} from "lucide-react";
import Swal from "sweetalert2";
import * as couponAPI from "../../../api/coupon";
import type { GlobalCoupon, FilterOptions } from "../interface";

export default function GlobalCouponsPage() {
  const navigate = useNavigate();
  const [coupons, setCoupons] = useState<GlobalCoupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState<FilterOptions>({
    status: "all",
    discountType: "all",
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [draftFilters, setDraftFilters] = useState<FilterOptions>(filters);
  const [actionCoupon, setActionCoupon] = useState<GlobalCoupon | null>(null);

  const activeFilterCount =
    (filters.status !== "all" ? 1 : 0) +
    (filters.discountType !== "all" ? 1 : 0);

  useEffect(() => {
    fetchCoupons();
    //eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const fetchCoupons = async () => {
    setLoading(true);
    try {
      const params: any = {};
      if (filters.status !== "all") params.status = filters.status;
      if (filters.discountType !== "all")
        params.discountType = filters.discountType;

      const response = await couponAPI.getAllGlobalCoupons(params);
      if (response.success && response.data) {
        setCoupons(response.data.data);
      }
    } catch (error) {
      console.error("Error fetching coupons:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-50 text-emerald-700 border-emerald-200";
      case "expired":
        return "bg-slate-50 text-slate-600 border-slate-200";
      case "disabled":
        return "bg-rose-50 text-rose-700 border-rose-200";
      case "scheduled":
        return "bg-amber-50 text-amber-700 border-amber-200";
      default:
        return "bg-slate-50 text-slate-600 border-slate-200";
    }
  };

  const handleDisable = async (code: string) => {
    const result = await Swal.fire({
      title: "Disable Coupon",
      text: "Are you sure you want to disable this coupon?",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, disable it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const response = await couponAPI.disableGlobalCoupon(code);
        if (response.success) {
          Swal.fire({
            icon: "success",
            title: "Disabled",
            text: "Coupon has been disabled successfully",
            timer: 2000,
            showConfirmButton: false,
          });
          fetchCoupons();
        } else {
          Swal.fire({
            icon: "error",
            title: "Failed",
            text: response?.error || "Failed to disable coupon",
          });
        }
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error?.message || "Failed to disable coupon",
        });
      }
    }
  };

  const handleDelete = async (code: string) => {
    const result = await Swal.fire({
      title: "Delete Coupon",
      text: "Are you sure you want to delete this coupon? This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#d33",
      cancelButtonColor: "#3085d6",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    });

    if (result.isConfirmed) {
      try {
        const response = await couponAPI.deleteGlobalCoupon(code);
        if (response.success) {
          Swal.fire({
            icon: "success",
            title: "Deleted",
            text: "Coupon has been deleted successfully",
            timer: 2000,
            showConfirmButton: false,
          });
          fetchCoupons();
        } else {
          Swal.fire({
            icon: "error",
            title: "Failed",
            text: response?.error || "Failed to delete coupon",
          });
        }
      } catch (error: any) {
        Swal.fire({
          icon: "error",
          title: "Error",
          text: error?.message || "Failed to delete coupon",
        });
      }
    }
  };

  const filteredCoupons = coupons.filter(
    (coupon) =>
      coupon.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      coupon.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  // Calculate stats
  const totalCoupons = coupons.length;
  const activeCoupons = coupons.filter((c) => c.status === "active").length;
  const expiredCoupons = coupons.filter((c) => c.status === "expired").length;
  const totalUsed = coupons.reduce((sum, c) => sum + c.usedCount, 0);

  const formatDiscount = (coupon: GlobalCoupon) =>
    coupon.discountType === "fixed"
      ? `${coupon.discountValue} BDT`
      : `${coupon.discountValue}%`;

  if (loading) {
    return (
      <MainView title='Global Coupons'>
        <MobilePage
          icon={<Ticket className='h-5 w-5 text-primary' />}
          title='Global Coupons'
          subtitle='Manage public coupons available to all customers'
          back
          onBack={() => navigate("/coupons")}>
          <div className='min-h-screen bg-muted/60'>
            <div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6'>
              <div className='mobile:block hidden'>
                <MobileSkeletonList count={6} />
              </div>
              <div className='hidden md:flex min-h-[50vh] items-center justify-center'>
                <PageLoader domain='settings' text='Loading Coupons' />
              </div>
            </div>
          </div>
        </MobilePage>
      </MainView>
    );
  }

  return (
    <MainView title='Global Coupons'>
      <MobilePage
        icon={<Ticket className='h-5 w-5 text-primary' />}
        title='Global Coupons'
        subtitle='Manage public coupons available to all customers'
        back
        onBack={() => navigate("/coupons")}
        actions={
          <MobileFilterTrigger
            onClick={() => {
              setDraftFilters(filters);
              setFilterSheetOpen(true);
            }}
            className='bg-primary/10 text-primary active:scale-95 transition-transform'
            activeCount={activeFilterCount}
          />
        }
        fab={
          <MobileFab
            icon={<Plus className='h-5 w-5' />}
            label='Create'
            onClick={() => navigate("/coupons/global/create")}
          />
        }>
        <div className='min-h-screen bg-muted/60 dark:bg-background'>
          <div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6'>
            {/* Page Header */}
            <div className='hidden md:block'>
              <PageHeader
                icon={<Ticket className='h-5 w-5' />}
                title='Global Coupons'
                subtitle='Manage public coupons available to all customers'
                count={
                  <span className='rounded-md px-2.5 py-1 text-base font-semibold text-muted-foreground tabular-nums'>
                    {totalCoupons} total
                  </span>
                }
                actions={
                  <button
                    onClick={() => navigate("/coupons/global/create")}
                    className='inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-150 shadow-sm shadow-indigo-200'>
                    <Plus className='h-4 w-4' />
                    Create Coupon
                  </button>
                }
              />
            </div>

            {/* Summary Strip */}
            <div className='hidden md:grid grid-cols-2 md:grid-cols-4 gap-3'>
              {[
                {
                  label: "Total Coupons",
                  value: totalCoupons.toString(),
                  accent: "text-indigo-600",
                  bg: "bg-indigo-50",
                },
                {
                  label: "Active Coupons",
                  value: activeCoupons.toString(),
                  accent: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
                {
                  label: "Expired Coupons",
                  value: expiredCoupons.toString(),
                  accent: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Total Used",
                  value: totalUsed.toString(),
                  accent: "text-rose-600",
                  bg: "bg-rose-50",
                },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className='flex items-center gap-3 bg-background rounded-xl border border-border px-4 py-3 shadow-sm'>
                  <div
                    className={`w-2 h-2 rounded-full ${stat.bg.replace("bg-", "bg-").replace("50", "400")}`}
                  />
                  <div className='min-w-0'>
                    <p
                      className={`text-lg font-semibold ${stat.accent} leading-none`}>
                      {stat.value}
                    </p>
                    <p className='text-xs text-muted-foreground mt-0.5 truncate'>
                      {stat.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Mobile stat row */}
            <MobileStatRow>
              <MobileStatTile
                label='Total'
                value={totalCoupons}
                icon={<Ticket className='h-4 w-4' />}
                tone='bg-indigo-50 text-indigo-600'
              />
              <MobileStatTile
                label='Active'
                value={activeCoupons}
                icon={<Ticket className='h-4 w-4' />}
                tone='bg-emerald-50 text-emerald-600'
              />
              <MobileStatTile
                label='Expired'
                value={expiredCoupons}
                icon={<Ticket className='h-4 w-4' />}
                tone='bg-amber-50 text-amber-600'
              />
              <MobileStatTile
                label='Used'
                value={totalUsed}
                icon={<Percent className='h-4 w-4' />}
                tone='bg-rose-50 text-rose-600'
              />
            </MobileStatRow>

            {/* Mobile search */}
            <div className='mobile:block hidden relative'>
              <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
              <Input
                placeholder='Search by code or name...'
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className='pl-10'
              />
            </div>

            {/* Filters */}
            <div className='hidden md:block bg-background rounded-xl border border-border shadow-sm p-4 md:p-5'>
              <div className='flex flex-col md:flex-row gap-4'>
                <div className='flex-1'>
                  <label className='text-sm font-medium text-foreground mb-1.5 block'>
                    Status
                  </label>
                  <Select
                    value={filters.status}
                    onValueChange={(value) =>
                      setFilters({ ...filters, status: value as any })
                    }>
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Select status' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All Statuses</SelectItem>
                      <SelectItem value='active'>Active</SelectItem>
                      <SelectItem value='expired'>Expired</SelectItem>
                      <SelectItem value='disabled'>Disabled</SelectItem>
                      <SelectItem value='scheduled'>Scheduled</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex-1'>
                  <label className='text-sm font-medium text-foreground mb-1.5 block'>
                    Discount Type
                  </label>
                  <Select
                    value={filters.discountType}
                    onValueChange={(value) =>
                      setFilters({ ...filters, discountType: value as any })
                    }>
                    <SelectTrigger className='w-full'>
                      <SelectValue placeholder='Select type' />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value='all'>All Types</SelectItem>
                      <SelectItem value='fixed'>Fixed Amount</SelectItem>
                      <SelectItem value='percentage'>Percentage</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className='flex-1'>
                  <label className='text-sm font-medium text-foreground mb-1.5 block'>
                    Search
                  </label>
                  <div className='relative'>
                    <Search className='absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground' />
                    <Input
                      placeholder='Search by code or name...'
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className='pl-10'
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className='hidden md:block bg-background rounded-xl border border-border shadow-sm overflow-hidden'>
              <div className='overflow-x-auto'>
                <Table>
                  <TableHeader>
                    <TableRow className='border-border hover:bg-muted/50'>
                      <TableHead className='font-semibold text-foreground'>
                        Code
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Name
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Discount
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Validity
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Usage
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Status
                      </TableHead>
                      <TableHead className='font-semibold text-foreground'>
                        Auto-Apply
                      </TableHead>
                      <TableHead className='font-semibold text-foreground text-right'>
                        Actions
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredCoupons.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={8}
                          className='text-center py-12 text-muted-foreground'>
                          <div className='flex flex-col items-center gap-3'>
                            <Ticket className='w-12 h-12 text-muted-foreground' />
                            <p>
                              No coupons found. Create your first coupon to get
                              started.
                            </p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredCoupons.map((coupon) => (
                        <TableRow
                          key={coupon._id}
                          className='border-border hover:bg-muted/50'>
                          <TableCell className='font-mono font-medium text-foreground'>
                            {coupon.code}
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className='font-medium text-foreground'>
                                {coupon.name}
                              </div>
                              {coupon.description && (
                                <div className='text-sm text-muted-foreground truncate max-w-xs'>
                                  {coupon.description}
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div>
                              <div className='font-medium text-foreground'>
                                {coupon.discountType === "fixed"
                                  ? `${coupon.discountValue} BDT`
                                  : `${coupon.discountValue}%`}
                              </div>
                              {coupon.maxDiscountAmount && (
                                <div className='text-xs text-muted-foreground'>
                                  Max: {coupon.maxDiscountAmount} BDT
                                </div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className='text-sm text-muted-foreground'>
                              <div>
                                From:{" "}
                                {new Date(
                                  coupon.validFrom,
                                ).toLocaleDateString()}
                              </div>
                              <div>
                                Until:{" "}
                                {new Date(
                                  coupon.validUntil,
                                ).toLocaleDateString()}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className='text-sm text-muted-foreground'>
                              <div className='font-medium text-foreground'>
                                {coupon.usedCount} used
                              </div>
                              <div className='text-muted-foreground'>
                                {coupon.totalUsageLimit
                                  ? `${coupon.totalUsageLimit} total`
                                  : "Unlimited"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge
                              className={getStatusColor(coupon.status)}
                              variant='outline'>
                              {coupon.status}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {coupon.autoApply ? (
                              <Badge
                                variant='outline'
                                className='bg-emerald-50 text-emerald-700 border-emerald-200'>
                                Priority: {coupon.priority}
                              </Badge>
                            ) : (
                              <span className='text-muted-foreground text-sm'>
                                No
                              </span>
                            )}
                          </TableCell>
                          <TableCell className='text-right'>
                            <div className='flex justify-end gap-1'>
                              <button
                                onClick={() =>
                                  navigate(
                                    `/coupons/global/edit/${coupon.code}`,
                                  )
                                }
                                className='inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-muted transition-all duration-150'>
                                <Edit className='w-4 h-4' />
                              </button>
                              {coupon.status === "active" && (
                                <button
                                  onClick={() => handleDisable(coupon.code)}
                                  className='inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-amber-600 hover:bg-amber-50 transition-all duration-150'>
                                  <Power className='w-4 h-4' />
                                </button>
                              )}
                              <button
                                onClick={() => handleDelete(coupon.code)}
                                className='inline-flex items-center justify-center w-8 h-8 rounded-lg text-muted-foreground hover:text-rose-600 hover:bg-rose-50 transition-all duration-150'>
                                <Trash2 className='w-4 h-4' />
                              </button>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Mobile coupon list */}
            <div className='mobile:block hidden'>
              {filteredCoupons.length === 0 ? (
                <MobileEmptyState
                  icon={<Ticket className='h-7 w-7' />}
                  title='No coupons found'
                  description='Create your first coupon to get started.'
                  action={
                    <button
                      onClick={() => navigate("/coupons/global/create")}
                      className='m3-ripple inline-flex items-center gap-1.5 h-10 px-5 text-sm font-medium text-white bg-indigo-600 rounded-full'>
                      <Plus className='h-4 w-4' />
                      Create Coupon
                    </button>
                  }
                />
              ) : (
                <MobileStaggeredList>
                  {filteredCoupons.map((coupon) => (
                    <MobileListCard
                      key={coupon._id}
                      onClick={() => setActionCoupon(coupon)}
                      leading={
                        <div className='flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50'>
                          <Ticket className='h-5 w-5 text-indigo-600' />
                        </div>
                      }
                      title={
                        <span className='font-mono tracking-wide'>
                          {coupon.code}
                        </span>
                      }
                      subtitle={coupon.name}
                      badge={
                        <Badge
                          className={getStatusColor(coupon.status)}
                          variant='outline'>
                          {coupon.status}
                        </Badge>
                      }
                      trailing={
                        <ChevronRight className='h-5 w-5 text-muted-foreground' />
                      }>
                      <div className='mt-2 flex flex-wrap items-center gap-1.5 text-[11px] text-muted-foreground'>
                        <span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5 font-medium text-foreground'>
                          {formatDiscount(coupon)}
                        </span>
                        <span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5'>
                          {coupon.usedCount} used
                          {coupon.totalUsageLimit
                            ? ` / ${coupon.totalUsageLimit}`
                            : ""}
                        </span>
                        <span className='inline-flex items-center rounded-full bg-muted px-2 py-0.5'>
                          Until{" "}
                          {new Date(coupon.validUntil).toLocaleDateString()}
                        </span>
                        {coupon.autoApply && (
                          <span className='inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-emerald-700'>
                            Auto-apply
                          </span>
                        )}
                      </div>
                    </MobileListCard>
                  ))}
                </MobileStaggeredList>
              )}
            </div>
          </div>
        </div>

        {/* Mobile row actions */}
        <MobileActionSheet
          open={!!actionCoupon}
          onOpenChange={(open) => {
            if (!open) setActionCoupon(null);
          }}
          title={actionCoupon?.code}
          description={actionCoupon?.name}
          actions={[
            {
              icon: <Edit className='h-4 w-4' />,
              label: "Edit coupon",
              onClick: () =>
                navigate(`/coupons/global/edit/${actionCoupon?.code}`),
            },
            ...(actionCoupon?.status === "active"
              ? [
                  {
                    icon: <Power className='h-4 w-4' />,
                    label: "Disable coupon",
                    onClick: () => handleDisable(actionCoupon!.code),
                  },
                ]
              : []),
            {
              icon: <Trash2 className='h-4 w-4' />,
              label: "Delete coupon",
              destructive: true,
              onClick: () => handleDelete(actionCoupon!.code),
            },
          ]}
        />

        {/* Mobile filters */}
        <MobileFilterSheet
          open={filterSheetOpen}
          onOpenChange={setFilterSheetOpen}
          onApply={() => setFilters(draftFilters)}
          onReset={() => {
            setDraftFilters({ status: "all", discountType: "all" });
            setFilters({ status: "all", discountType: "all" });
          }}>
          <div className='space-y-4 py-1'>
            <div>
              <label className='text-sm font-medium text-foreground mb-1.5 block'>
                Status
              </label>
              <Select
                value={draftFilters.status}
                onValueChange={(value) =>
                  setDraftFilters({ ...draftFilters, status: value as any })
                }>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select status' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Statuses</SelectItem>
                  <SelectItem value='active'>Active</SelectItem>
                  <SelectItem value='expired'>Expired</SelectItem>
                  <SelectItem value='disabled'>Disabled</SelectItem>
                  <SelectItem value='scheduled'>Scheduled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className='text-sm font-medium text-foreground mb-1.5 block'>
                Discount Type
              </label>
              <Select
                value={draftFilters.discountType}
                onValueChange={(value) =>
                  setDraftFilters({
                    ...draftFilters,
                    discountType: value as any,
                  })
                }>
                <SelectTrigger className='w-full'>
                  <SelectValue placeholder='Select type' />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value='all'>All Types</SelectItem>
                  <SelectItem value='fixed'>Fixed Amount</SelectItem>
                  <SelectItem value='percentage'>Percentage</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </MobileFilterSheet>
      </MobilePage>
    </MainView>
  );
}
