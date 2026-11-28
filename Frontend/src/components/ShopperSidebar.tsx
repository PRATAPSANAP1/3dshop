
import { useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Store,
  Package,
  ShoppingCart,
  User,
  LogOut,
  Truck,
  Heart,
  Search,
  LayoutGrid,
  HelpCircle,
  Settings,
  QrCode,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import ScanShopQRModal from "@/components/ScanShopQRModal";

const navItems = [
  { to: "/catalog",    icon: Search,       label: "Products",         color: "text-orange-500", bg: "bg-orange-500/10",  activeBg: "bg-gradient-to-r from-orange-500/15 to-amber-500/10" },
  { to: "/categories", icon: LayoutGrid,   label: "Categories",       color: "text-amber-600",  bg: "bg-amber-500/10",  activeBg: "bg-gradient-to-r from-amber-500/15 to-orange-500/10" },
  { to: "/orders",     icon: Package,      label: "Orders",          color: "text-orange-500", bg: "bg-orange-500/10",  activeBg: "bg-gradient-to-r from-orange-500/15 to-amber-500/10" },
  { to: "/delivery",   icon: Truck,        label: "Delivery",       color: "text-amber-600",  bg: "bg-amber-500/10",  activeBg: "bg-gradient-to-r from-amber-500/15 to-orange-500/10" },
  { to: "/cart",       icon: ShoppingCart, label: "Cart",               color: "text-orange-500", bg: "bg-orange-500/10",  activeBg: "bg-gradient-to-r from-orange-500/15 to-amber-500/10" },
  { to: "/wishlist",   icon: Heart,        label: "Wishlist",           color: "text-rose-500",   bg: "bg-rose-500/10",   activeBg: "bg-gradient-to-r from-rose-500/15 to-pink-500/10" },
  { to: "/help",       icon: HelpCircle,   label: "Help",            color: "text-slate-500",  bg: "bg-slate-500/10",  activeBg: "bg-gradient-to-r from-slate-500/15 to-slate-400/10" },
];

const bottomItems = [
  { to: "/profile", icon: User, label: "Profile", color: "text-slate-500", bg: "bg-slate-500/10" },
  { to: "/settings", icon: Settings, label: "Settings", color: "text-slate-500", bg: "bg-slate-500/10" },
];

export const ShopperSidebarContent = () => {
  const location = useLocation();
  const { user, logout } = useAuth();
  const [isScanQROpen, setIsScanQROpen] = useState(false);

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden">
      <ScanShopQRModal open={isScanQROpen} onClose={() => setIsScanQROpen(false)} />

      <div className="px-3 pt-3 pb-1">
        <button
          type="button"
          onClick={() => setIsScanQROpen(true)}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md shadow-orange-500/20 transition-all active:scale-[0.98]"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 shrink-0">
            <QrCode className="h-[18px] w-[18px] text-white" />
          </div>
          <div className="flex-1 min-w-0 text-left">
            <p className="text-[13px] font-black leading-none uppercase tracking-wider">Scan Shop QR</p>
            <p className="text-[10px] text-orange-100 font-medium mt-0.5 truncate">Open 3D Store View</p>
          </div>
        </button>
      </div>

      <div className="px-6 pt-3 pb-2">
        <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em]">Navigation</p>
      </div>

      <div className="flex-1 overflow-y-auto px-3">
        <div className="space-y-1">
          {navItems.map((item, i) => {
            const isActive = location.pathname === item.to;
            return (
              <motion.div
                key={item.to}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04, duration: 0.3 }}
              >
                <NavLink
                  to={item.to}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 relative overflow-hidden ${
                    isActive
                      ? `${item.activeBg} shadow-sm border border-slate-100/80`
                      : "hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`flex h-9 w-9 items-center justify-center rounded-xl transition-all duration-300 shrink-0 ${
                      isActive
                        ? `${item.bg} shadow-sm`
                        : "bg-slate-50 group-hover:bg-slate-100"
                    }`}
                  >
                    <item.icon
                      className={`h-[18px] w-[18px] transition-colors duration-300 ${
                        isActive ? item.color : "text-slate-400 group-hover:text-slate-600"
                      }`}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p
                      className={`text-[13px] font-bold leading-none transition-colors duration-300 ${
                        isActive ? "text-slate-900" : "text-slate-600"
                      }`}
                    >
                      {item.label}
                    </p>
                    {(item as any).desc && <p className="text-[10px] text-slate-400 font-medium mt-0.5 truncate">{(item as any).desc}</p>}
                  </div>
                  {isActive && (
                    <motion.div
                      layoutId="shopper-indicator"
                      className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded-l-full"
                      style={{ background: "linear-gradient(180deg, #EA580C, #D97706)" }}
                      transition={{ type: "spring", stiffness: 300, damping: 30 }}
                    />
                  )}
                </NavLink>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-4 pt-4 border-t border-slate-100">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.2em] px-3 mb-2">Account</p>
          <div className="space-y-1">
            {bottomItems.map((item, i) => {
              const isActive = location.pathname === item.to;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={`group flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-300 ${
                    isActive ? "bg-slate-50 shadow-sm" : "hover:bg-slate-50"
                  }`}
                >
                  <div
                    className={`flex h-8 w-8 items-center justify-center rounded-lg transition-colors ${
                      isActive ? item.bg : "bg-slate-50 group-hover:bg-slate-100"
                    }`}
                  >
                    <item.icon
                      className={`h-4 w-4 ${isActive ? item.color : "text-slate-400"}`}
                    />
                  </div>
                  <span className={`text-[13px] font-bold ${isActive ? "text-slate-900" : "text-slate-500"}`}>
                    {item.label}
                  </span>
                </NavLink>
              );
            })}
          </div>
        </div>
      </div>

      {user && (
        <div className="border-t border-slate-100 p-3 mt-auto">
          <button
            onClick={logout}
            className="flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-rose-500 hover:bg-rose-50 transition-all font-bold group"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-rose-50 text-rose-500 group-hover:bg-rose-100 transition-colors">
              <LogOut className="h-4 w-4" />
            </div>
            <span className="text-[13px]">Logout</span>
          </button>
        </div>
      )}
    </div>
  );
};

const ShopperSidebar = () => {
  return (
    <motion.aside
      initial={{ x: -20, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
      className="fixed left-0 top-0 z-40 hidden md:flex h-screen w-64 flex-col bg-white border-r border-slate-100 shadow-sm"
    >
      <div className="p-5 border-b border-slate-100 flex items-center gap-3">
        <motion.div
          whileHover={{ scale: 1.05, rotate: 3 }}
          className="flex h-10 w-10 items-center justify-center rounded-xl shadow-sm shrink-0"
          style={{ background: "linear-gradient(135deg, #EA580C 0%, #D97706 100%)" }}
        >
          <Store size={20} className="text-white" />
        </motion.div>
        <div>
          <p className="font-heading text-lg font-black tracking-tighter uppercase leading-none">
            <span className="text-gradient">3D</span>
            <span className="text-slate-900 lowercase font-bold tracking-tight">shop</span>
          </p>
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.15em] mt-0.5">Shopper Dashboard</p>
        </div>
      </div>
      <ShopperSidebarContent />
    </motion.aside>
  );
};

export default ShopperSidebar;
