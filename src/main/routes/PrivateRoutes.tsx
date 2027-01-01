import { Route } from "react-router-dom";
import { useSettings } from "../../contexts/SettingsContext";
import ProtectedRoute from "../../ProtectedRoute";
import MainView from "../../coreComponents/mainView";
import LegacyMainView from "../../coreComponents/legacyMainView";
import DashboardAnalyticsPage from "../../pages/dashboardV2/DashboardPage";
import AgentView from "../../pages/dashboardV2/agentView";
import PurchaseOrders from "../../pages/purchaseOrder/purchaseOrders";
import CreatePurchaseOrder from "../../pages/purchaseOrder/CreatePurchaseOrder";
import UpdatePurchaseOrder from "../../pages/purchaseOrder/UpdatePurchaseOrder";
import TransactionsPage from "../../pages/transection";
import ReserveStore from "../../pages/reserve";
import SingleReserveStore from "../../pages/reserve/singleReserveStore";
import AddRecord from "../../pages/reserve/addRecord";
import EditRecord from "../../pages/reserve/editRecord";
import { UserComponent } from "../../pages/user";
import ProfilePage from "../../pages/user/userProfile";
import RolesListPage from "../../pages/role";
import EditRolePage from "../../pages/role/editView";
import CreateRolePage from "../../pages/role/create";
import ViewRolePage from "../../pages/role/viewRolePage";
import ChatPage from "../../pages/chat";
import AssistantPage from "../../pages/assistant";
import { JobsManagement } from "../../pages/settings";
import LocationSettings from "../../pages/settings/LocationSettings";
import PrepaymentSettings from "../../pages/settings/PrepaymentSettings";
import FraudManagementPage from "../../pages/fraud";
import BkashTransactionsPage from "../../pages/bkash-transactions";
import PendingOrdersPage from "../../pages/pending-orders";
import ReportPage from "../../pages/report";
import DailyReportPage from "../../pages/report/DailyReport";
import ReportsV2 from "../../pages/reports-v2";
import DeliveryPage from "../../pages/delivery";
import { NotificationPage } from "../../pages/notifications";
import { AuditDashboard } from "../../pages/admin/components/AuditDashboard";
import { ActivityLogPage } from "../../pages/admin/components/ActivityLogPage";
import { StockAdjustmentsPage } from "../../pages/admin/components/StockAdjustmentsPage";
import { OrderModificationsPage } from "../../pages/admin/components/OrderModificationsPage";
import { PackageManagementPage } from "../../pages/package/PackageManagement";
import { PackageDashboardPage } from "../../pages/package";
import { PackageDetailsPage } from "../../pages/package/PackageDetails";
import { BarcodeScannerPage } from "../../pages/package/BarcodeScanner";
import OrderConfirmation from "../../pages/order/OrderConfirmation";
import OrderDetails from "../../pages/order/OrderDetails";
import CreateOrder from "../../pages/order/CreateOrder";
import CreateOrderV2 from "../../pages/order/CreateOrderV2";
import ProductDetails from "../../pages/product/ProductDetails";
import ProductAnalytics from "../../pages/product/ProductAnalytics";
import SMSPage from "../../pages/bulk-communication/SMSPage";
import { CommissionManagementPage } from "../../pages/commission";
import { UserCommissionPage } from "../../pages/user/userCommissions";
import EmailPage from "../../pages/bulk-communication/EmailPage";
import CreateSMSCampaign from "../../pages/bulk-communication/components/CreateSMSCampaign";
import CreateEmailCampaign from "../../pages/bulk-communication/components/CreateEmailCampaign";
import CampaignDetails from "../../pages/bulk-communication/components/CampaignDetails";
import CustomerAnalytics from "../../pages/customers/CustomerAnalytics";
import CouponDashboard from "../../pages/coupon";
import GlobalCouponsPage from "../../pages/coupon/GlobalCoupons";
import CreateGlobalCoupon from "../../pages/coupon/GlobalCoupons/CreateGlobalCoupon";
import CustomerCouponsPage from "../../pages/coupon/CustomerCoupons";
import CouponAnalyticsPage from "../../pages/coupon/Analytics";
import OperationRequestsPage from "../../pages/operation-requests";
import BlogPage from "../../pages/blog";
import BlogForm from "../../pages/blog/blogForm";

// Layout switcher component for create order
const CreateOrderLayoutSwitch = () => {
  const { createOrderLayoutType } = useSettings();
  return createOrderLayoutType === "product-first" ? (
    <CreateOrderV2 />
  ) : (
    <CreateOrder />
  );
};

export const ProtectedRoutes = () => {
  const { layoutType } = useSettings();
  const MainViewComponent = layoutType === "legacy" ? LegacyMainView : MainView;

  return (
    <>
      <Route
        path='/audit'
        element={
          <ProtectedRoute page='audit' requiredAction='view'>
            <AuditDashboard />
          </ProtectedRoute>
        }
      />
      <Route
        path='/audit/stock-adjustments'
        element={
          <ProtectedRoute page='audit' requiredAction='view'>
            <StockAdjustmentsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/audit/order-modifications'
        element={
          <ProtectedRoute page='audit' requiredAction='view'>
            <OrderModificationsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/activity'
        element={
          <ProtectedRoute page='activity' requiredAction='view'>
            <ActivityLogPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/fraud'
        element={
          <ProtectedRoute page='fraud' requiredAction='view'>
            <FraudManagementPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bkash-transactions'
        element={
          <ProtectedRoute page='bkashtransaction' requiredAction='view'>
            <BkashTransactionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/pending-orders'
        element={
          <ProtectedRoute page='pendingorder' requiredAction='view'>
            <PendingOrdersPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/home'
        element={
          <ProtectedRoute page='all'>
            <AgentView />
          </ProtectedRoute>
        }
      />
      <Route
        path='/dashboard'
        element={
          <ProtectedRoute page='Dashboard' requiredAction='view'>
            <DashboardAnalyticsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/purchase-order/list'
        element={
          <ProtectedRoute page='PurchaseOrder'>
            <PurchaseOrders />
          </ProtectedRoute>
        }
      />
      <Route
        path='/purchase-order/create'
        element={
          <ProtectedRoute page='PurchaseOrder' requiredAction='create'>
            <CreatePurchaseOrder />
          </ProtectedRoute>
        }
      />
      <Route
        path='/purchase-order/update/:id'
        element={
          <ProtectedRoute page='PurchaseOrder' requiredAction='edit'>
            <UpdatePurchaseOrder />
          </ProtectedRoute>
        }
      />
      <Route
        path='/transactions'
        element={
          <ProtectedRoute page='Transaction'>
            <TransactionsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/stores'
        element={
          <ProtectedRoute page='ReserveStore'>
            <ReserveStore />
          </ProtectedRoute>
        }
      />
      <Route
        path='/store/:storeId'
        element={
          <ProtectedRoute page='ReserveStore' requiredAction='store_access'>
            <SingleReserveStore />
          </ProtectedRoute>
        }
      />
      <Route
        path='/store/:storeId/add-record'
        element={
          <ProtectedRoute page='ReserveRecord' requiredAction='create'>
            <AddRecord />
          </ProtectedRoute>
        }
      />
      <Route
        path='/store/:storeId/edit-record/:recordId'
        element={
          <ProtectedRoute page='ReserveRecord' requiredAction='edit'>
            <EditRecord />
          </ProtectedRoute>
        }
      />
      <Route
        path='/users'
        element={
          <ProtectedRoute page='user' requiredAction='view'>
            <MainViewComponent title='User Management'>
              <UserComponent />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/profile'
        element={
          <ProtectedRoute page='profile'>
            <MainViewComponent title='User Profile'>
              <ProfilePage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/roles'
        element={
          <ProtectedRoute page='role'>
            <MainViewComponent title='Role Management'>
              <RolesListPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/commission'
        element={
          <ProtectedRoute page='commission' requiredAction='view'>
            <MainViewComponent title='Commission Management'>
              <CommissionManagementPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/my-commissions'
        element={
          <ProtectedRoute page='commission' requiredAction='personal_access'>
            <UserCommissionPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/user/:userId/commissions'
        element={
          <ProtectedRoute page='user-commissions' requiredAction='view'>
            <MainViewComponent title='User Commissions'>
              <UserCommissionPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/roles/:id/edit'
        element={
          <ProtectedRoute page='role' requiredAction='edit'>
            <MainViewComponent title='Role Edit'>
              <EditRolePage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/roles/create'
        element={
          <ProtectedRoute page='role' requiredAction='create'>
            <MainViewComponent title='Role Create'>
              <CreateRolePage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/role/:id'
        element={
          <ProtectedRoute page='role' requiredAction='view'>
            <MainViewComponent title='Role View'>
              <ViewRolePage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/chat'
        element={
          <ProtectedRoute page='Chat' requiredAction='view'>
            <MainViewComponent title='Support'>
              <ChatPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/assistant'
        element={
          <ProtectedRoute page='assistant' requiredAction='view'>
            <MainViewComponent title='Hikari Spark'>
              <AssistantPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/settings/jobs'
        element={
          <ProtectedRoute page='settings' requiredAction='jobs_management'>
            <MainViewComponent title='Action Settings'>
              <JobsManagement />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/settings/locations'
        element={
          <ProtectedRoute page='settings' requiredAction='locations_management'>
            <MainViewComponent title='Location Settings'>
              <LocationSettings />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/settings/prepayment-rules'
        element={
          <ProtectedRoute
            page='settings'
            requiredAction='prepayment_management'>
            <MainViewComponent title='Prepayment Rules'>
              <PrepaymentSettings />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/reports'
        element={
          <ProtectedRoute page='Report' requiredAction='view'>
            <MainViewComponent title='Reports & Analytics'>
              <ReportPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/reports-v2'
        element={
          <ProtectedRoute page='Report' requiredAction='view'>
            <MainViewComponent title='Reports & Analytics V2'>
              <ReportsV2 />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/daily-reports'
        element={
          <ProtectedRoute page='DailyReport' requiredAction='view'>
            <MainViewComponent title='Daily Reports'>
              <DailyReportPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/operation-requests'
        element={
          <ProtectedRoute page='OperationRequest' requiredAction='view'>
            <MainViewComponent title='Operation Requests'>
              <OperationRequestsPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/delivery'
        element={
          <ProtectedRoute page='delivery' requiredAction='view'>
            <MainViewComponent title='Delivery Management'>
              <DeliveryPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/notifications'
        element={
          <ProtectedRoute page='all'>
            <NotificationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/packages'
        element={
          <ProtectedRoute page='Package'>
            <MainViewComponent title='Package Management'>
              <PackageManagementPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/packages/dashboard'
        element={
          <ProtectedRoute page='Package'>
            <MainViewComponent title='Package Dashboard'>
              <PackageDashboardPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/packages/:orderNumber'
        element={
          <ProtectedRoute page='Package'>
            <MainViewComponent title='Package Details'>
              <PackageDetailsPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/packages/scan'
        element={
          <ProtectedRoute page='Package'>
            <MainViewComponent title='Barcode Scanner'>
              <BarcodeScannerPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/order/create'
        element={
          <ProtectedRoute page='order' requiredAction='create'>
            <CreateOrderLayoutSwitch />
          </ProtectedRoute>
        }
      />
      <Route
        path='/order/create/v2'
        element={
          <ProtectedRoute page='order' requiredAction='create'>
            <CreateOrderV2 />
          </ProtectedRoute>
        }
      />
      <Route
        path='/order/confirmation'
        element={
          <ProtectedRoute page='order' requiredAction='edit'>
            <OrderConfirmation />
          </ProtectedRoute>
        }
      />
      <Route
        path='/order/:orderId'
        element={
          <ProtectedRoute page='order' requiredAction='view'>
            <OrderDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path='/products/:id'
        element={
          <ProtectedRoute page='Product' requiredAction='view'>
            <ProductDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path='/products/analytics'
        element={
          <ProtectedRoute page='product' requiredAction='analytics'>
            <ProductAnalytics />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bulk-communication/sms'
        element={
          <ProtectedRoute page='BulkCommunication' requiredAction='view'>
            <SMSPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bulk-communication/sms/create'
        element={
          <ProtectedRoute page='BulkCommunication' requiredAction='create'>
            <CreateSMSCampaign />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bulk-communication/email'
        element={
          <ProtectedRoute page='BulkCommunication' requiredAction='view'>
            <EmailPage />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bulk-communication/email/create'
        element={
          <ProtectedRoute page='BulkCommunication' requiredAction='create'>
            <CreateEmailCampaign />
          </ProtectedRoute>
        }
      />
      <Route
        path='/bulk-communication/:type/:campaignId'
        element={
          <ProtectedRoute page='BulkCommunication' requiredAction='view'>
            <CampaignDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path='/customers/analytics'
        element={
          <ProtectedRoute page='CustomerAnalytics' requiredAction='view'>
            <MainViewComponent title='Customer Analytics'>
              <CustomerAnalytics />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/coupons'
        element={
          <ProtectedRoute page='Coupon' requiredAction='view'>
            <MainViewComponent title='Coupon Management'>
              <CouponDashboard />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/coupons/global'
        element={
          <ProtectedRoute page='Coupon' requiredAction='view'>
            <MainViewComponent title='Global Coupons'>
              <GlobalCouponsPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/coupons/global/create'
        element={
          <ProtectedRoute page='Coupon' requiredAction='create'>
            <MainViewComponent title='Create Global Coupon'>
              <CreateGlobalCoupon />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/coupons/customer'
        element={
          <ProtectedRoute page='Coupon' requiredAction='assign'>
            <MainViewComponent title='Customer Coupons'>
              <CustomerCouponsPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/coupons/analytics'
        element={
          <ProtectedRoute page='Coupon' requiredAction='analytics'>
            <MainViewComponent title='Coupon Analytics'>
              <CouponAnalyticsPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/blog'
        element={
          <ProtectedRoute page='Blog' requiredAction='view'>
            <MainViewComponent title='Blog'>
              <BlogPage />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/blog/create'
        element={
          <ProtectedRoute page='Blog' requiredAction='create'>
            <MainViewComponent title='Create Blog Post'>
              <BlogForm />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
      <Route
        path='/blog/edit/:id'
        element={
          <ProtectedRoute page='Blog' requiredAction='edit'>
            <MainViewComponent title='Edit Blog Post'>
              <BlogForm />
            </MainViewComponent>
          </ProtectedRoute>
        }
      />
    </>
  );
};
