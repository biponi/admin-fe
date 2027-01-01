import { useNavigate } from "react-router-dom";
import MainView from "../../coreComponents/mainView";
import {
  MobilePage,
  MobileListCard,
  MobileStaggeredList,
  rippleProps,
} from "../../components/mobile";
import { PageHeader } from "../../components/PageHeader";
import { Ticket, Users, BarChart3, Plus, ChevronRight } from "lucide-react";

export default function CouponDashboard() {
  const navigate = useNavigate();

  const features = [
    {
      title: "Global Coupons",
      description:
        "Create and manage public coupons available to all customers",
      icon: Ticket,
      path: "/coupons/global",
    },
    {
      title: "Customer Coupons",
      description:
        "Assign personalized coupons to individual customers or segments",
      icon: Users,
      path: "/coupons/customer",
    },
    {
      title: "Analytics",
      description:
        "View usage statistics, customer segments, and performance metrics",
      icon: BarChart3,
      path: "/coupons/analytics",
    },
  ];

  const handleCreateCoupon = () => {
    navigate("/coupons/global/create");
  };

  return (
    <MainView title='Coupons'>
      <MobilePage
        title='Coupons'
        icon={<Ticket className='h-5 w-5 text-primary' />}
        subtitle='Create, manage, and track coupons for your customers'
        actions={
          <button
            onClick={handleCreateCoupon}
            aria-label='Create coupon'
            className='m3-ripple grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground shadow-sm active:scale-95 transition-transform'
            {...rippleProps()}>
            <Plus className='h-5 w-5' />
          </button>
        }>
        <div className='min-h-screen bg-muted/60 dark:bg-background'>
          <div className='max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-6 space-y-6'>
            {/* Page Header */}
            <div className='hidden md:block'>
              <PageHeader
                icon={<Ticket className='h-5 w-5' />}
                title='Coupons'
                subtitle='Create, manage, and track coupons for your customers'
                actions={
                  <button
                    onClick={handleCreateCoupon}
                    className='inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 rounded-lg hover:bg-indigo-700 active:bg-indigo-800 transition-all duration-150 shadow-sm shadow-indigo-200'>
                    <Plus className='h-4 w-4' />
                    Create Coupon
                  </button>
                }
              />
            </div>

            {/* Summary Strip */}
            <div className='grid grid-cols-2 md:grid-cols-4 gap-3'>
              {[
                {
                  label: "Global Coupons",
                  value: "—",
                  accent: "text-indigo-600",
                  bg: "bg-indigo-50",
                },
                {
                  label: "Customer Coupons",
                  value: "—",
                  accent: "text-emerald-600",
                  bg: "bg-emerald-50",
                },
                {
                  label: "Active Coupons",
                  value: "—",
                  accent: "text-amber-600",
                  bg: "bg-amber-50",
                },
                {
                  label: "Total Redeemed",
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

            {/* Feature Cards */}
            <div className='hidden md:grid grid-cols-1 md:grid-cols-3 gap-4'>
              {features.map((feature) => {
                const Icon = feature.icon;
                return (
                  <button
                    key={feature.title}
                    onClick={() => navigate(feature.path)}
                    className='group bg-background rounded-xl border border-border/60 p-5 shadow-sm hover:shadow-md hover:border-border transition-all duration-200 text-left'>
                    <div className='flex items-center gap-3 mb-3'>
                      <div className='flex items-center justify-center w-10 h-10 rounded-lg bg-indigo-50 group-hover:bg-indigo-100 transition-colors duration-200'>
                        <Icon className='h-5 w-5 text-indigo-600' />
                      </div>
                      <h3 className='text-base font-semibold text-foreground'>
                        {feature.title}
                      </h3>
                    </div>
                    <p className='text-sm text-muted-foreground leading-relaxed'>
                      {feature.description}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Mobile feature list */}
            <div className='mobile:block hidden'>
              <MobileStaggeredList>
                {features.map((feature) => {
                  const Icon = feature.icon;
                  return (
                    <MobileListCard
                      key={feature.title}
                      onClick={() => navigate(feature.path)}
                      leading={
                        <div className='flex items-center justify-center w-10 h-10 rounded-xl bg-indigo-50'>
                          <Icon className='h-5 w-5 text-indigo-600' />
                        </div>
                      }
                      title={feature.title}
                      subtitle={feature.description}
                      trailing={
                        <ChevronRight className='h-5 w-5 text-muted-foreground' />
                      }
                    />
                  );
                })}
              </MobileStaggeredList>
            </div>
          </div>
        </div>
      </MobilePage>
    </MainView>
  );
}
