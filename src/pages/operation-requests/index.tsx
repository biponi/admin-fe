import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import {
  useOperationRequests,
  OperationRequest,
} from "./hooks/useOperationRequests";
import { RequestCard } from "./components/RequestCard";
import { RequestDetailsModal } from "./components/RequestDetailsModal";
import { RequestFilters } from "./components/RequestFilters";
import { RequestStatistics } from "./components/RequestStatistics";
import { Button } from "@/components/ui/button";
import {
  AlertCircle,
  ClipboardList,
  ClipboardCheck,
  RefreshCw,
  User,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import MainView from "@/coreComponents/mainView";
import { PageHeader } from "../../components/PageHeader";
import { MobilePage, rippleProps } from "@/components/mobile";
import { PageLoader } from "@/components/loaders";

const OperationRequestsPage = () => {
  const user = useSelector((state: any) => state?.user);
  const currentUserId = user?.id || "";
  const { hasRequiredPermission } = useRoleCheck();

  const canViewStatistics = hasRequiredPermission("OperationRequest", "view");
  const canApprove = hasRequiredPermission("OperationRequest", "approve");
  const canReject = hasRequiredPermission("OperationRequest", "reject");

  const {
    requests,
    statistics,
    loading,
    error,
    pagination,
    fetchRequests,
    fetchMyRequests,
    fetchStatistics,
    approveRequest,
    rejectRequest,
    cancelRequest,
    refresh,
    clearError,
  } = useOperationRequests();

  const [activeTab, setActiveTab] = useState("pending");
  const [viewingMyRequests, setViewingMyRequests] = useState(false);
  const [selectedRequest, setSelectedRequest] =
    useState<OperationRequest | null>(null);
  const [detailsModalOpen, setDetailsModalOpen] = useState(false);

  const fetchData = (status = activeTab) => {
    const params = { status: status === "all" ? undefined : status };
    if (canViewStatistics && !viewingMyRequests) {
      fetchStatistics();
      fetchRequests(params);
    } else {
      fetchMyRequests(params);
    }
  };

  useEffect(() => {
    fetchData();
  }, [canViewStatistics, viewingMyRequests, activeTab]);

  useEffect(() => {
    if (activeTab !== "pending") return;
    const interval = setInterval(() => {
      const params = { status: "pending" };
      canViewStatistics && !viewingMyRequests
        ? fetchRequests(params)
        : fetchMyRequests(params);
    }, 30000);
    return () => clearInterval(interval);
  }, [
    activeTab,
    canViewStatistics,
    viewingMyRequests,
    fetchRequests,
    fetchMyRequests,
  ]);

  const handleTabChange = (tab: string) => setActiveTab(tab);

  const handleViewMyRequests = () => {
    setViewingMyRequests(true);
    setActiveTab("all");
  };
  const handleViewAllRequests = () => {
    setViewingMyRequests(false);
    setActiveTab("pending");
  };

  const handleRefresh = () => {
    fetchData();
    toast.success("Refreshed successfully");
  };

  const handleViewDetails = (request: OperationRequest) => {
    setSelectedRequest(request);
    setDetailsModalOpen(true);
  };

  const handleApprove = async (requestId: string): Promise<boolean> => {
    const success = await approveRequest(requestId);
    if (success) fetchData();
    return success;
  };

  const handleReject = async (
    requestId: string,
    adminNotes?: string,
  ): Promise<boolean> => {
    const success = await rejectRequest(requestId, adminNotes);
    if (success) fetchData();
    return success;
  };

  const handleCancel = async (requestId: string): Promise<boolean> => {
    const success = await cancelRequest(requestId);
    if (success) fetchData();
    return success;
  };

  const getPendingCount = () => {
    if (!canViewStatistics) return 0;
    return (
      statistics.find((s) => s.operationType === "product_delete")?.pending || 0
    );
  };

  return (
    <MainView title='Operation Requests'>
      <MobilePage
        title={
          viewingMyRequests ? "My Deletion Requests" : "Operation Requests"
        }
        icon={<ClipboardCheck className='h-5 w-5' />}
        noBottomNav
        actions={
          <button
            onClick={handleRefresh}
            disabled={loading}
            aria-label='Refresh'
            className='m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary active:scale-95 transition-transform disabled:opacity-50'
            {...rippleProps()}>
            <RefreshCw
              className={`h-4.5 w-4.5 ${loading ? "animate-spin" : ""}`}
            />
          </button>
        }>
        <div className='min-h-screen bg-muted/60 dark:bg-background'>
          <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6 mobile:px-3 mobile:py-4 mobile:pb-[calc(5rem+env(safe-area-inset-bottom))]'>
            {/* Header */}
            <PageHeader
              className='mobile:hidden'
              icon={<ClipboardCheck className='h-5 w-5 text-white' />}
              title={
                viewingMyRequests
                  ? "My Deletion Requests"
                  : "Operation Requests"
              }
              subtitle={
                canViewStatistics && !viewingMyRequests
                  ? "Manage and approve deletion requests"
                  : "View and track your deletion requests"
              }
              count={
                pagination?.total != null ? (
                  <span className='rounded-md px-2.5 py-1 text-base font-semibold text-muted-foreground tabular-nums'>
                    {pagination.total} total
                  </span>
                ) : undefined
              }
              actions={
                <div className='flex items-center gap-2 shrink-0'>
                  {canViewStatistics &&
                    (viewingMyRequests ? (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={handleViewAllRequests}
                        className='h-8 px-3 text-xs rounded-xl border-border/60 text-muted-foreground hover:bg-muted hover:border-border gap-1.5 transition-all duration-150 shadow-sm'>
                        <Users className='w-3.5 h-3.5' />
                        All Requests
                      </Button>
                    ) : (
                      <Button
                        variant='outline'
                        size='sm'
                        onClick={handleViewMyRequests}
                        className='h-8 px-3 text-xs rounded-xl border-border/60 text-muted-foreground hover:bg-muted hover:border-border gap-1.5 transition-all duration-150 shadow-sm'>
                        <User className='w-3.5 h-3.5' />
                        My Requests
                      </Button>
                    ))}
                  <Button
                    variant='outline'
                    size='sm'
                    onClick={handleRefresh}
                    disabled={loading}
                    className='h-8 px-3 text-xs rounded-xl border-border/60 text-muted-foreground hover:bg-muted hover:border-border gap-1.5 transition-all duration-150 shadow-sm'>
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
                    />
                    Refresh
                  </Button>
                </div>
              }
            />

            {/* Error banner */}
            {error && (
              <div className='bg-background rounded-xl border border-rose-100 shadow-sm px-5 py-4'>
                <div className='flex items-start gap-3'>
                  <div className='w-8 h-8 rounded-lg bg-rose-50 flex items-center justify-center shrink-0 mt-0.5'>
                    <AlertCircle className='w-4 h-4 text-rose-500' />
                  </div>
                  <div className='flex-1 min-w-0'>
                    <p className='text-sm font-semibold text-foreground'>
                      Failed to load requests
                    </p>
                    <p className='text-xs text-muted-foreground mt-0.5'>
                      {error}
                    </p>
                  </div>
                  <button
                    onClick={clearError}
                    className='text-xs text-muted-foreground/70 hover:text-muted-foreground transition-colors shrink-0 mt-0.5'>
                    Dismiss
                  </button>
                </div>
              </div>
            )}

            {/* Statistics */}
            {canViewStatistics &&
              !viewingMyRequests &&
              statistics.length > 0 && (
                <RequestStatistics
                  statistics={statistics}
                  isLoading={loading}
                />
              )}

            {/* Filters */}
            <RequestFilters
              activeTab={activeTab}
              onTabChange={handleTabChange}
              pendingCount={getPendingCount()}
              refresh={handleRefresh}
              isLoading={loading}
              showMyRequestsOnly={viewingMyRequests}
              onViewMyRequests={
                canViewStatistics ? handleViewMyRequests : undefined
              }
              onViewAllRequests={
                canViewStatistics ? handleViewAllRequests : undefined
              }
            />

            {/* Requests list */}
            {loading && requests.length === 0 ? (
              <div className='bg-background rounded-xl border border-border shadow-sm'>
                <PageLoader domain='system' text='Loading Requests' />
              </div>
            ) : requests.length === 0 ? (
              <div className='bg-background rounded-xl border border-border shadow-sm'>
                <div className='flex flex-col items-center justify-center py-20 gap-3'>
                  <div className='w-14 h-14 rounded-2xl bg-indigo-50 flex items-center justify-center'>
                    <ClipboardList
                      className='w-7 h-7 text-indigo-300'
                      strokeWidth={1.5}
                    />
                  </div>
                  <p className='text-sm font-semibold text-foreground'>
                    No requests found
                  </p>
                  <p className='text-xs text-muted-foreground'>
                    {activeTab !== "all"
                      ? `There are no ${activeTab} requests right now.`
                      : "No requests have been made yet."}
                  </p>
                </div>
              </div>
            ) : (
              <div className='grid gap-3 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3'>
                {requests.map((request) => (
                  <RequestCard
                    key={request.id}
                    request={request}
                    onViewDetails={handleViewDetails}
                    showActions={canApprove || canReject || viewingMyRequests}
                    onApprove={canApprove ? handleApprove : undefined}
                    onReject={canReject ? handleReject : undefined}
                    onCancel={viewingMyRequests ? handleCancel : undefined}
                    canApprove={canApprove}
                    canReject={canReject}
                    isCurrentUserRequest={viewingMyRequests}
                  />
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className='bg-background rounded-xl border border-border shadow-sm px-5 py-4'>
                <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
                  <p className='text-xs text-muted-foreground'>
                    Page{" "}
                    <span className='font-semibold text-foreground'>
                      {pagination.page}
                    </span>{" "}
                    of{" "}
                    <span className='font-semibold text-foreground'>
                      {pagination.pages}
                    </span>{" "}
                    ·{" "}
                    <span className='font-semibold text-foreground'>
                      {pagination.total}
                    </span>{" "}
                    total
                  </p>
                  <div className='flex items-center gap-2'>
                    <Button
                      variant='outline'
                      size='sm'
                      disabled={pagination.page === 1}
                      onClick={() => {
                        const params = {
                          page: pagination.page - 1,
                          limit: pagination.limit,
                        };
                        canViewStatistics && !viewingMyRequests
                          ? fetchRequests({
                              status:
                                activeTab === "all" ? undefined : activeTab,
                              ...params,
                            })
                          : fetchMyRequests({
                              status:
                                activeTab === "all" ? undefined : activeTab,
                              ...params,
                            });
                      }}
                      className='h-7 px-3 text-xs rounded-xl border-border/60 text-muted-foreground hover:bg-muted hover:border-border gap-1 transition-all duration-150'>
                      Previous
                    </Button>
                    <Button
                      variant='outline'
                      size='sm'
                      disabled={pagination.page === pagination.pages}
                      onClick={() => {
                        const params = {
                          page: pagination.page + 1,
                          limit: pagination.limit,
                        };
                        canViewStatistics && !viewingMyRequests
                          ? fetchRequests({
                              status:
                                activeTab === "all" ? undefined : activeTab,
                              ...params,
                            })
                          : fetchMyRequests({
                              status:
                                activeTab === "all" ? undefined : activeTab,
                              ...params,
                            });
                      }}
                      className='h-7 px-3 text-xs rounded-xl border-border/60 text-muted-foreground hover:bg-muted hover:border-border gap-1 transition-all duration-150'>
                      Next
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Details Modal */}
            <RequestDetailsModal
              request={selectedRequest}
              open={detailsModalOpen}
              onOpenChange={setDetailsModalOpen}
              onApprove={canApprove ? handleApprove : undefined}
              onReject={canReject ? handleReject : undefined}
              onCancel={viewingMyRequests ? handleCancel : undefined}
              canApprove={canApprove}
              canReject={canReject}
              isCurrentUserRequest={viewingMyRequests}
            />
          </div>
        </div>
      </MobilePage>
    </MainView>
  );
};

export default OperationRequestsPage;
