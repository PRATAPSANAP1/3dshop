import { Suspense, lazy } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes, Navigate, useLocation } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import { AnimatePresence } from "framer-motion";
import Navbar from "./components/Navbar";
import BrandingLoader from "./components/BrandingLoader";
import React from "react";

// Error Boundary to catch lazy loading failures
class ErrorBoundary extends React.Component<{children: React.ReactNode}, {hasError: boolean}> {
  constructor(props: {children: React.ReactNode}) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() { return { hasError: true }; }
  componentDidCatch(error: any) {
    if (error.message?.includes('Failed to fetch dynamically imported module') || 
        error.message?.includes('Importing a module script failed')) {
      window.location.reload();
    }
  }
  render() {
    if (this.state.hasError) return <BrandingLoader />;
    return this.props.children;
  }
}


// Eager imports (critical path)
import Login from "./pages/Login";
import AppLayout from "./components/AppLayout";
import NotFound from "./pages/NotFound";

// Lazy imports (code-split)
const HomePage = lazy(() => import("./pages/HomePage"));
const Landing = lazy(() => import("./pages/Landing"));
const Shop3D = lazy(() => import("./pages/Shop3D"));
const Index = lazy(() => import("./pages/Index"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const AdminAIDashboard = lazy(() => import("./pages/AdminAIDashboard"));
const Products = lazy(() => import("./pages/Products"));
const Racks = lazy(() => import("./pages/Racks"));
const ShopBuilder = lazy(() => import("./pages/ShopBuilder"));
const Scanner = lazy(() => import("./pages/Scanner"));
const Notifications = lazy(() => import("./pages/Notifications"));
const SmartStore = lazy(() => import("./pages/SmartStore"));
const Billing = lazy(() => import("./pages/Billing"));
const Orders = lazy(() => import("./pages/Orders"));
const Delivery = lazy(() => import("./pages/Delivery"));
const Logistics = lazy(() => import("./pages/Logistics"));
const Profile = lazy(() => import("./pages/Profile"));
const CustomerSearch = lazy(() => import("./pages/CustomerSearch"));
const ShopperCatalog = lazy(() => import("./pages/ShopperCatalog"));
const Categories = lazy(() => import("./pages/Categories"));
const Deals = lazy(() => import("./pages/Deals"));
const Cart = lazy(() => import("./pages/Cart"));
const Wishlist = lazy(() => import("./pages/Wishlist"));
const ProductDetail = lazy(() => import("./pages/ProductDetail"));
const Checkout = lazy(() => import("./pages/Checkout"));
const Users = lazy(() => import("./pages/Users"));
const AuditLogs = lazy(() => import("./pages/AuditLogs"));
const Coupons = lazy(() => import("./pages/Coupons"));
const Settings = lazy(() => import("./pages/Settings"));
const HelpCenter = lazy(() => import("./pages/HelpCenter"));
const Shops = lazy(() => import("./pages/Shops"));
const Collection = lazy(() => import("./pages/Collection"));

// New multi-tenant pages
const EmployeeDashboard = lazy(() => import("./pages/EmployeeDashboard"));
const Employees = lazy(() => import("./pages/Employees"));
const JoinPage = lazy(() => import("./pages/JoinPage"));
const DeveloperDashboard = lazy(() => import("./pages/DeveloperDashboard"));

// Godown lazy imports
const GodownLayout = lazy(() => import("./components/GodownLayout"));
const GodownOverview = lazy(() => import("./pages/Godown/Overview"));
const GodownBuilder = lazy(() => import("./pages/Godown/Builder"));
const ManageRacks = lazy(() => import("./pages/Godown/ManageRacks"));
const ManageShelves = lazy(() => import("./pages/Godown/ManageShelves"));
const GodownStock = lazy(() => import("./pages/Godown/Stock"));
const StockTransfer = lazy(() => import("./pages/Godown/Transfer"));
const GodownReports = lazy(() => import("./pages/Godown/Reports"));
const GodownSettings = lazy(() => import("./pages/Godown/Settings"));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      gcTime: 5 * 60_000,
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading && !user) return <BrandingLoader />;
  return user ? <>{children}</> : <Navigate to="/login" replace />;
};

const AdminRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  return (user?.role === 'admin' || user?.role === 'developer') ? <>{children}</> : <Navigate to="/login" replace />;
};

const EmployeeRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  return (user?.role === 'employee' || user?.role === 'admin' || user?.role === 'developer')
    ? <>{children}</>
    : <Navigate to="/login" replace />;
};

const DeveloperRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  return user?.role === 'developer' ? <>{children}</> : <Navigate to="/login" replace />;
};


// Smart redirect based on role
const SmartRedirect = () => {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  if (!user) return <Navigate to="/home" replace />;
  switch (user.role) {
    case 'developer': return <Navigate to="/developer" replace />;
    case 'admin': return <Navigate to="/dashboard" replace />;
    case 'employee': return <Navigate to="/employee-dashboard" replace />;
    default: return <Navigate to="/catalog" replace />;
  }
};

// Guests see HomePage, logged-in users see their portal
const GuestOrStoreRoute = () => {
  const { user, loading } = useAuth();
  if (loading && !user) return null;
  return user ? <SmartRedirect /> : <Navigate to="/home" replace />;
};

const AnimatedRoutes = () => {
  const location = useLocation();
  return (
    <Suspense fallback={null}>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          {/* ── Public / Guest / QR routes ── */}
          <Route path="/login" element={<Login />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/join" element={<JoinPage />} />
          <Route path="/store-map/:shopName" element={<CustomerSearch isQRMode={true} />} />
          <Route path="/store-map" element={<CustomerSearch isQRMode={true} />} />
          <Route path="/in-store/:shopName" element={<CustomerSearch isQRMode={true} />} />

          {/* ── App shell (sidebar + layout) ── */}
          <Route element={<AppLayout />}>
            {/* Admin-only */}
            <Route path="/dashboard" element={<AdminRoute><Dashboard /></AdminRoute>} />
            <Route path="/ai-dashboard" element={<AdminRoute><AdminAIDashboard /></AdminRoute>} />
            <Route path="/products" element={<AdminRoute><Products /></AdminRoute>} />
            <Route path="/users" element={<AdminRoute><Users /></AdminRoute>} />
            <Route path="/racks" element={<AdminRoute><Racks /></AdminRoute>} />
            <Route path="/shop-builder" element={<AdminRoute><ShopBuilder /></AdminRoute>} />
            <Route path="/scanner" element={<EmployeeRoute><Scanner /></EmployeeRoute>} />
            <Route path="/smartstore" element={<AdminRoute><SmartStore /></AdminRoute>} />
            <Route path="/billing" element={<AdminRoute><Billing /></AdminRoute>} />
            <Route path="/audit-logs" element={<AdminRoute><AuditLogs /></AdminRoute>} />
            <Route path="/coupons" element={<AdminRoute><Coupons /></AdminRoute>} />
            <Route path="/logistics" element={<AdminRoute><Logistics /></AdminRoute>} />
            <Route path="/employees" element={<AdminRoute><Employees /></AdminRoute>} />
            <Route path="/shops" element={<AdminRoute><Shops /></AdminRoute>} />

            {/* Developer-only */}
            <Route path="/developer" element={<DeveloperRoute><DeveloperDashboard /></DeveloperRoute>} />

            {/* Employee dashboard */}
            <Route path="/employee-dashboard" element={<EmployeeRoute><EmployeeDashboard /></EmployeeRoute>} />


            {/* Godown Routes */}
            <Route path="/godown" element={<AdminRoute><GodownLayout /></AdminRoute>}>
              <Route index element={<Navigate to="overview" replace />} />
              <Route path="overview" element={<GodownOverview />} />
              <Route path="builder" element={<GodownBuilder />} />
              <Route path="racks" element={<ManageRacks />} />
              <Route path="shelves" element={<ManageShelves />} />
              <Route path="stock" element={<GodownStock />} />
              <Route path="transfer" element={<StockTransfer />} />
              <Route path="reports" element={<GodownReports />} />
              <Route path="settings" element={<GodownSettings />} />
            </Route>

            {/* Root → Smart redirect */}
            <Route path="/" element={<GuestOrStoreRoute />} />
            <Route path="/shop-experience" element={<CustomerSearch />} />
            <Route path="/explore" element={<Navigate to="/catalog" replace />} />

            {/* Shopper routes (protected) */}
            <Route path="/catalog" element={<ProtectedRoute><ShopperCatalog /></ProtectedRoute>} />
            <Route path="/product/:id" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
            <Route path="/categories" element={<ProtectedRoute><Categories /></ProtectedRoute>} />
            <Route path="/deals" element={<ProtectedRoute><Deals /></ProtectedRoute>} />
            <Route path="/collection" element={<Collection />} />
            <Route path="/cart" element={<ProtectedRoute><Cart /></ProtectedRoute>} />
            <Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} />
            <Route path="/wishlist" element={<ProtectedRoute><Wishlist /></ProtectedRoute>} />
            <Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} />
            <Route path="/delivery" element={<ProtectedRoute><Delivery /></ProtectedRoute>} />
            <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
            <Route path="/settings" element={<ProtectedRoute><Settings /></ProtectedRoute>} />
            <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
            <Route path="/help" element={<HelpCenter />} />
          </Route>


          <Route path="*" element={<NotFound />} />
        </Routes>
      </AnimatePresence>
    </Suspense>
  );
};

const AppContent = () => (
  <div className="flex min-h-screen flex-col bg-white">
    <Navbar />
    <ErrorBoundary>
      <AnimatedRoutes />
    </ErrorBoundary>
  </div>
);



const App = () => (
  <>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Sonner position="top-right" expand={true} richColors closeButton />
          <BrowserRouter
            future={{
              v7_startTransition: true,
              v7_relativeSplatPath: true,
            }}
          >
            <AppContent />
          </BrowserRouter>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  </>
);



export default App;
