import React from "react";
import { 
  LayoutDashboard,
  Layers,
  Package,
  Percent,
  FileText,
  CreditCard,
  Gift,
  BarChart4,
  LifeBuoy,
  Sparkles,
  Settings,
  Truck,
  Archive,
  LogOut
} from "lucide-react";
import { UserRole } from "../types";

interface SidebarProps {
  activeView: string;
  setActiveView: (view: string) => void;
  hasApiKey: boolean;
  userRole: UserRole;
  notificationCount?: number;
  currentUser?: { id: string; name: string; username: string; role: UserRole } | null;
  onLogout?: () => void;
}

export default function Sidebar({ 
  activeView, 
  setActiveView, 
  hasApiKey, 
  userRole, 
  notificationCount = 3,
  currentUser,
  onLogout
}: SidebarProps) {
  
  const isDealer = userRole === "Dealer";

  // Menu layout grouped by operations
  const menuGroups = [
    {
      title: "Core Portal Operations",
      items: [
        { id: "dashboard", name: "Home Dashboard", icon: LayoutDashboard },
        { id: "orders", name: "Dealer Orders & Cart", icon: Layers },
        { id: "products", name: "Product Catalog", icon: Package },
        { id: "schemes", name: "Schemes & Slab Benefits", icon: Percent }
      ]
    },
    {
      title: "Ledger & Financials",
      items: [
        { id: "ledger", name: "Statement Ledger", icon: FileText },
        { id: "payments", name: "Payments Vault Desk", icon: CreditCard },
        { id: "inventory", name: "Stock Inventory", icon: Archive },
        { id: "delivery", name: "Delivery Tracking", icon: Truck }
      ]
    },
    {
      title: "System Insights",
      items: [
        { id: "reports", name: "Analytics & Reports", icon: BarChart4 },
        { id: "support", name: "Support Claims Hub", icon: LifeBuoy },
        { id: "ai_assistant", name: "GoMax Core AI Agent", icon: Sparkles },
        { id: "settings", name: "Setup Settings", icon: Settings }
      ]
    }
  ];

  return (
    <aside className="w-60 border-r border-slate-200 bg-white flex flex-col h-full p-4.5 select-none font-sans shrink-0 overflow-y-auto shadow-sm">
      
      {/* Premium Asian Paints style simple branding block */}
      <div className="flex items-center gap-2.5 mb-5 mt-1 border-b border-slate-100 pb-4">
        <div className="w-8 h-8 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-sm shadow-md shadow-blue-100">
          G
        </div>
        <div className="flex flex-col">
          <div className="flex items-center gap-1">
            <span className="text-[13px] font-extrabold tracking-tight text-slate-900 uppercase leading-none">
              GoMax
            </span>
            <span className="text-[10px] font-bold text-orange-600 font-mono">OS</span>
          </div>
          <span className="text-[7.5px] font-mono font-bold text-slate-400 uppercase tracking-wider mt-0.5">
            PREMIUM PARTNER SUITE
          </span>
        </div>
      </div>

      {/* Navigation groups */}
      <nav className="flex-1 space-y-4 pr-0.5">
        {menuGroups.map((grp) => (
          <div key={grp.title} className="space-y-1">
            <span className="text-[8px] uppercase tracking-wider text-slate-400 font-extrabold px-3 font-mono">
              {grp.title}
            </span>
            {grp.items.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveView(item.id)}
                  className={`w-full flex items-center justify-between px-3 py-1.5 text-[10.5px] font-medium transition-all group rounded-lg ${
                    isActive
                      ? "bg-blue-50/80 text-blue-700 font-black border-l-2 border-blue-600"
                      : "text-slate-600 hover:text-slate-900 hover:bg-slate-50 border-l-2 border-transparent relative"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${
                      isActive ? "text-blue-600" : "text-slate-400 group-hover:text-slate-800"
                    }`} />
                    <span>{item.name}</span>
                  </div>

                  {item.id === "ai_assistant" ? (
                    <span className="text-[7px] font-mono px-1 rounded bg-blue-600/10 text-blue-600 border border-blue-200 scale-90 font-bold">
                      GPT
                    </span>
                  ) : item.id === "support" ? (
                    <span className="text-[7px] font-mono px-1 rounded bg-rose-50 text-rose-600 border border-rose-100 scale-90">
                      SOS
                    </span>
                  ) : null}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Profile summary banner */}
      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between select-none">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="h-8 w-8 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-[10px] font-extrabold font-mono text-blue-700 font-bold shrink-0">
            {userRole === "Dealer" ? "D" : userRole === "Sales Manager" ? "M" : "SA"}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[10.5px] font-bold text-slate-800 truncate">
              {currentUser ? currentUser.name : (userRole === "Dealer" ? "Suresh Gupta" : userRole === "Sales Manager" ? "Vikram Malhotra" : "Sanjay Singhania")}
            </span>
            <span className="text-[8px] text-slate-400 font-mono tracking-wider truncate uppercase">{userRole}</span>
          </div>
        </div>

        {onLogout && (
          <button
            onClick={onLogout}
            className="p-1 px-1.5 rounded-lg border border-slate-200 hover:border-rose-300 hover:text-rose-600 transition text-slate-400 cursor-pointer"
            title="Log Out Session"
          >
            <LogOut className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

    </aside>
  );
}
