import React, { useState, useEffect } from "react";
import { toast } from "sonner";
import { Card } from "../../components/ui/card";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/select";
import {
  Activity,
  History,
  DollarSign,
  Wallet,
  Clock3,
  CircleDollarSign,
  PiggyBank,
} from "lucide-react";
import { getUserProfile } from "../../api/user";
import useLoginAuth from "../auth/hooks/useLoginAuth";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import { useCommission } from "../../hooks/useCommission";
import { UserProfileHeader } from "./components/UserProfileHeader";
import { UserPerformancePanel } from "./components/UserPerformancePanel";
import { UserActivityTimeline } from "./components/UserActivityTimeline";
import { ActivityInsightsPanel } from "./components/ActivityInsightsPanel";
import { EditProfileDialog } from "./components/EditProfileDialog";
import { UserCommissionTable } from "./commission-components/UserCommissionTable";
import dayjs from "dayjs";
import { startOfDay, endOfDay } from "date-fns";
import { DateRange } from "react-day-picker";
import { DateRangePicker } from "../../coreComponents/DateRangePicker";
import { useAdminAudit } from "../../hooks/useAdminAudit";
import { UserPerformanceDetailResponse } from "../../api/adminAudit";
import { InlineLoader } from "../../components/loaders";
import { formatCurrency } from "../../utils/inventoryReportUtils";

type ProfileTab = "overview" | "activity" | "commission";

const ProfilePage = () => {
  const { fetchUserById } = useLoginAuth();
  const { hasRequiredPermission } = useRoleCheck();
  const { fetchPersonalCommissions } = useCommission();
  const hasCommissionAccess = hasRequiredPermission(
    "commission",
    "personal_access",
  );

  const [profile, setProfile] = useState({
    id: "",
    name: "",
    email: "",
    avatar: "",
    role: "",
    bio: "",
    mobile_number: "",
    whatsapp_number: "",
    createdAt: "",
  });

  const [activeTab, setActiveTab] = useState<ProfileTab>("overview");
  const [editOpen, setEditOpen] = useState(false);

  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    endDate: new Date().toISOString(),
  });

  const [isLoadingProfile, setIsLoading] = useState(true);

  const { fetchUserDetail, isLoading, error } = useAdminAudit();
  const [userDetail, setUserDetail] =
    useState<UserPerformanceDetailResponse | null>(null);

  const [commissionTotals, setCommissionTotals] = useState({
    totalPaidAmount: 0,
    totalPendingAmount: 0,
    totalUnpaidAmount: 0,
  });

  useEffect(() => {
    if (profile?.id) {
      loadUserDetail();
    }
    // eslint-disable-next-line
  }, [profile?.id, dateRange?.startDate, dateRange?.endDate]);

  const loadUserDetail = async () => {
    const data = await fetchUserDetail(profile?.id, {
      startDate: dateRange?.startDate,
      endDate: dateRange?.endDate,
    });

    if (data) {
      setUserDetail(data);
    }
  };

  useEffect(() => {
    fetchProfile();
    //eslint-disable-next-line
  }, []);

  useEffect(() => {
    if (!hasCommissionAccess) return;
    fetchPersonalCommissions({ page: 1, limit: 20 }).then((data) => {
      if (data) {
        setCommissionTotals({
          totalPaidAmount: data.userTotals.totalPaidAmount,
          totalPendingAmount: data.userTotals.totalPendingAmount,
          totalUnpaidAmount: data.userTotals.totalUnpaidAmount,
        });
      }
    });
    // eslint-disable-next-line
  }, [hasCommissionAccess]);

  const fetchProfile = async () => {
    setIsLoading(true);
    const response = await getUserProfile();
    if (response.success) {
      setProfile(response.data);
    } else {
      toast.error(response.error || "Failed to fetch profile");
    }
    setIsLoading(false);
  };

  const handleProfileUpdate = async () => {
    await fetchProfile();
    if (profile.id) {
      const userId = parseInt(profile.id);
      if (!isNaN(userId)) {
        fetchUserById(userId);
      }
    }
  };

  const handleDateRangeUpdate = (values: { range: DateRange }) => {
    if (!values.range.from || !values.range.to) return;
    setDateRange({
      startDate: startOfDay(values.range.from).toISOString(),
      endDate: endOfDay(values.range.to).toISOString(),
    });
  };

  if (isLoadingProfile) {
    return (
      <div className='min-h-screen bg-muted/60 py-8 px-4'>
        <div className='max-w-7xl mx-auto'>
          <Card className='h-64 animate-pulse bg-muted' />
        </div>
      </div>
    );
  }

  const heroStats = userDetail
    ? [
        {
          label: "All time ops",
          value: (
            userDetail.summary.totalOrderActions +
            userDetail.summary.totalProductAdjustments
          ).toLocaleString(),
        },
        {
          label: "Order actions",
          value: userDetail.summary.totalOrderActions.toLocaleString(),
        },
        {
          label: "Stock adjustments",
          value: userDetail.summary.totalProductAdjustments.toLocaleString(),
        },
      ]
    : [];

  const tabs: { value: ProfileTab; label: string; icon: React.ReactNode }[] = [
    {
      value: "overview",
      label: "Overview",
      icon: <Activity className='w-4 h-4' />,
    },
    {
      value: "activity",
      label: "Activity",
      icon: <History className='w-4 h-4' />,
    },
    ...(hasCommissionAccess
      ? [
          {
            value: "commission" as ProfileTab,
            label: "Commission",
            icon: <DollarSign className='w-4 h-4' />,
          },
        ]
      : []),
  ];

  const commissionStats = [
    {
      label: "Pending",
      value: formatCurrency(commissionTotals.totalPendingAmount),
      icon: Clock3,
      iconClass: "text-amber-600 bg-amber-500/10",
    },
    {
      label: "Unpaid",
      value: formatCurrency(commissionTotals.totalUnpaidAmount),
      icon: CircleDollarSign,
      iconClass: "text-rose-600 bg-rose-500/10",
    },
    {
      label: "Total balance",
      value: formatCurrency(
        commissionTotals.totalPaidAmount +
          commissionTotals.totalPendingAmount +
          commissionTotals.totalUnpaidAmount,
      ),
      icon: PiggyBank,
      iconClass: "text-foreground bg-muted",
    },
  ];

  return (
    <div
      className='min-h-screen bg-muted/60 py-4 sm:py-6 px-4 w-full mobile:pb-[calc(5rem+env(safe-area-inset-bottom))] dark:bg-background'
      style={{
        backgroundImage:
          "radial-gradient(900px 420px at 12% -8%, rgba(214,178,103,0.06), transparent 60%)",
      }}>
      <div className='max-w-7xl mx-auto space-y-5'>
        {/* Profile Header */}
        <UserProfileHeader
          name={profile.name}
          email={profile.email}
          avatar={profile.avatar}
          role={profile.role}
          phoneNumber={profile?.whatsapp_number ?? "NOT AVAILABLE"}
          userDetail={userDetail}
          joinedDate={
            profile.createdAt
              ? dayjs(profile.createdAt).format("MMM DD, YYYY")
              : undefined
          }
          onEditClick={() => setEditOpen(true)}
        />

        {/* Shared date range filter — governs Overview + Activity. Hidden on the
            Commission tab, which has its own self-contained date + status filter,
            so only one date picker is ever visible at a time. */}
        {activeTab !== "commission" && (
          <div className='flex items-center justify-between gap-3 flex-wrap rounded-xl border border-border bg-card px-4 py-2.5 shadow-sm'>
            <p className='text-sm text-muted-foreground'>
              Showing performance data for the selected range
            </p>
            <DateRangePicker
              initialDateFrom={new Date(dateRange.startDate)}
              initialDateTo={new Date(dateRange.endDate)}
              showCompare={false}
              onUpdate={handleDateRangeUpdate}
            />
          </div>
        )}

        {/* Main Content - Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={(v) => setActiveTab(v as ProfileTab)}
          className='w-full'>
          {/* Mobile: dropdown tab switcher */}
          <div className='md:hidden'>
            <Select
              value={activeTab}
              onValueChange={(v) => setActiveTab(v as ProfileTab)}>
              <SelectTrigger className='w-full h-11'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {tabs.map((tab) => (
                  <SelectItem key={tab.value} value={tab.value}>
                    <div className='flex items-center gap-2'>
                      {tab.icon}
                      {tab.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Desktop: horizontal tabs */}
          <TabsList
            className={`hidden md:grid h-11 w-full gap-1 bg-muted/70 p-1 rounded-full lg:w-auto lg:inline-grid`}
            style={{
              gridTemplateColumns: `repeat(${tabs.length}, minmax(0, 1fr))`,
            }}>
            {tabs.map((tab) => (
              <TabsTrigger
                key={tab.value}
                value={tab.value}
                className='flex items-center gap-2 rounded-full text-muted-foreground transition-all duration-150 data-[state=active]:bg-background data-[state=active]:text-foreground data-[state=active]:shadow-sm [&[data-state=active]_svg]:text-[#ad8a34] dark:[&[data-state=active]_svg]:text-[#e3c888]'>
                {tab.icon}
                <span className='hidden md:inline'>{tab.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Overview Tab (default) */}
          <TabsContent value='overview' className='mt-6'>
            {profile.id ? (
              <UserPerformancePanel
                isLoading={isLoading}
                userDetail={userDetail}
                error={error}
              />
            ) : (
              <Card className='p-8 text-center'>
                <InlineLoader domain='analytics' text='Loading Performance' />
              </Card>
            )}
          </TabsContent>

          {/* Activity Tab — feed + insights side panel, so the wide desktop
              column isn't just a narrow timeline floating in empty space. */}
          <TabsContent value='activity' className='mt-6'>
            {profile.id ? (
              <div className='grid gap-4 lg:grid-cols-[1fr_320px] lg:items-start'>
                <UserActivityTimeline
                  userDetail={userDetail}
                  isLoading={isLoading}
                  error={error}
                />
                {userDetail && (
                  <ActivityInsightsPanel userDetail={userDetail} />
                )}
              </div>
            ) : (
              <Card className='p-8 text-center'>
                <InlineLoader domain='analytics' text='Loading Activity' />
              </Card>
            )}
          </TabsContent>

          {/* Commission Tab */}
          {hasCommissionAccess && (
            <TabsContent value='commission' className='mt-6 space-y-4'>
              <div className='grid gap-3 sm:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr_1fr]'>
                {/* Total earned — the headline number, carries the one accent color on this tab */}
                <div className='relative overflow-hidden rounded-2xl border border-[#d6b267]/25 bg-gradient-to-br from-[#d6b267]/[0.08] via-card to-card px-5 py-4 shadow-sm sm:col-span-3 lg:col-span-1'>
                  <div className='flex items-center gap-3'>
                    <div className='flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#d6b267]/15 text-[#ad8a34] dark:text-[#e3c888]'>
                      <Wallet className='h-5 w-5' />
                    </div>
                    <div className='min-w-0'>
                      <p className='text-2xl font-semibold leading-none tabular-nums text-foreground'>
                        {formatCurrency(commissionTotals.totalPaidAmount)}
                      </p>
                      <p className='mt-1.5 text-xs text-muted-foreground'>
                        Total earned
                      </p>
                    </div>
                  </div>
                </div>

                {commissionStats.map((stat) => (
                  <div
                    key={stat.label}
                    className='flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-sm'>
                    <div
                      className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${stat.iconClass}`}>
                      <stat.icon className='h-5 w-5' />
                    </div>
                    <div className='min-w-0'>
                      <p className='text-2xl font-semibold leading-none tabular-nums text-foreground'>
                        {stat.value}
                      </p>
                      <p className='mt-1.5 text-xs text-muted-foreground'>
                        {stat.label}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <UserCommissionTable userId={profile.id} />
            </TabsContent>
          )}
        </Tabs>
      </div>

      <EditProfileDialog
        open={editOpen}
        onOpenChange={setEditOpen}
        profile={profile}
        stats={heroStats}
        onProfileUpdate={handleProfileUpdate}
      />
    </div>
  );
};

export default ProfilePage;
