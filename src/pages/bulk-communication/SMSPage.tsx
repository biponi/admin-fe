import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../../components/ui/tabs";
import { Button } from "../../components/ui/button";
import MainView from "../../coreComponents/mainView";
import { MobilePage, rippleProps } from "@/components/mobile";
import {
  MessageSquare,
  Plus,
  BarChart3,
  RefreshCw,
  Zap,
  Megaphone,
} from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import CampaignList from "./components/CampaignList";
import QueueStats from "./components/QueueStats";
import useRoleCheck from "../auth/hooks/useRoleCheck";
import { useToast } from "../../components/ui/use-toast";

const SMSPage = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const { hasRequiredPermission } = useRoleCheck();
  const [activeTab, setActiveTab] = useState("campaigns");
  const [refreshKey, setRefreshKey] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);

  if (!hasRequiredPermission("bulkcommunication", "view")) {
    toast({
      variant: "destructive",
      title: "Access Denied",
      description: "You do not have permission to view bulk SMS campaigns",
    });
    return null;
  }

  const handleCreateCampaign = () => {
    navigate("/bulk-communication/sms/create");
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setRefreshKey((prev) => prev + 1);
    setTimeout(() => setIsRefreshing(false), 800);
  };

  return (
    <MainView title='Bulk SMS Campaigns'>
      <MobilePage
        icon={<Megaphone className='h-5 w-5 text-primary' />}
        title='Bulk SMS'
        subtitle='Manage and monitor your bulk messaging'
        actions={
          <>
            <button
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label='Refresh'
              className='m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary/10 text-primary active:scale-95 transition-transform disabled:opacity-50'
              {...rippleProps()}>
              <RefreshCw
                className={`h-5 w-5 ${isRefreshing ? "animate-spin" : ""}`}
              />
            </button>
            {hasRequiredPermission("bulkcommunication", "create") && (
              <button
                onClick={handleCreateCampaign}
                aria-label='New campaign'
                className='m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm active:scale-95 transition-transform'
                {...rippleProps()}>
                <Plus className='h-5 w-5' />
              </button>
            )}
          </>
        }>
        <div className='min-h-screen bg-muted/60 dark:bg-background'>
          <div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-4 md:py-6 space-y-4 md:space-y-6'>
            {/* Page Header */}
            <div className='hidden md:block'>
              <PageHeader
                icon={<Megaphone className='h-5 w-5' />}
                title='Bulk SMS'
                subtitle='Manage and monitor your bulk messaging'
                actions={
                  <div className='flex items-center gap-2'>
                    <button
                      onClick={handleRefresh}
                      disabled={isRefreshing}
                      className='inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-muted-foreground bg-background border border-border/60 rounded-lg hover:bg-muted hover:border-border transition-all duration-150 disabled:opacity-50 shadow-sm'>
                      <RefreshCw
                        className={`h-3.5 w-3.5 ${isRefreshing ? "animate-spin" : ""}`}
                      />
                      <span className='hidden md:inline'>Refresh</span>
                    </button>

                    {hasRequiredPermission("bulkcommunication", "create") && (
                      <button
                        onClick={handleCreateCampaign}
                        className='inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-150 shadow-sm shadow-indigo-200'>
                        <Plus className='h-4 w-4' />
                        New Campaign
                      </button>
                    )}
                  </div>
                }
              />
            </div>

            {/* Summary Strip */}
            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
              {[
                {
                  label: "Active Campaigns",
                  value: "—",
                  accent: "text-indigo-600",
                  bg: "bg-indigo-50",
                },
                {
                  label: "Queued Messages",
                  value: "—",
                  accent: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Sent Today",
                  value: "—",
                  accent: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
                {
                  label: "Failed",
                  value: "—",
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

            {/* Tabs */}
            <div className='bg-background rounded-2xl border border-border shadow-sm overflow-hidden'>
              <Tabs
                value={activeTab}
                onValueChange={setActiveTab}
                className='w-full'>
                {/* Tab Bar */}
                <div className='border-b border-border '>
                  <TabsList className='h-auto bg-transparent p-0 gap-0 rounded-none flex justify-start'>
                    <TabsTrigger
                      value='campaigns'
                      className='
                      relative flex items-center gap-2 px-4 py-4 text-sm font-medium rounded-none border-b-2 border-transparent
                      text-muted-foreground hover:text-foreground
                      data-[state=active]:text-indigo-600 data-[state=active]:border-indigo-600
                      data-[state=active]:bg-transparent
                      transition-all duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                    '>
                      <MessageSquare className='h-4 w-4' />
                      Campaigns
                    </TabsTrigger>
                    <TabsTrigger
                      value='queue'
                      className='
                      relative flex items-center gap-2 px-4 py-4 text-sm font-medium rounded-none border-b-2 border-transparent
                      text-muted-foreground hover:text-foreground
                      data-[state=active]:text-indigo-600 data-[state=active]:border-indigo-600
                      data-[state=active]:bg-transparent
                      transition-all duration-150
                      focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2
                    '>
                      <BarChart3 className='h-4 w-4' />
                      Queue Stats
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Tab Content */}
                <TabsContent
                  value='campaigns'
                  className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                  <CampaignList type='sms' key={`sms-${refreshKey}`} />
                </TabsContent>

                <TabsContent
                  value='queue'
                  className='p-4 md:p-6 mt-0 focus-visible:outline-none'>
                  <QueueStats type='sms' key={`sms-queue-${refreshKey}`} />
                </TabsContent>
              </Tabs>
            </div>
          </div>
        </div>
      </MobilePage>
    </MainView>
  );
};

export default SMSPage;
