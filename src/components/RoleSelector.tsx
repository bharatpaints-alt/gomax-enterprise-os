import React from "react";
import { 
  ShieldCheck, 
  Settings, 
  TrendingUp, 
  User, 
  Paintbrush, 
  Check 
} from "lucide-react";
import { UserRole } from "../types";

export interface RoleConfig {
  role: UserRole;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  description: string;
  badgeColor: string;
  bgActiveColor: string;
  borderColor: string;
}

const ROLES: RoleConfig[] = [
  {
    role: "Super Admin",
    label: "Super Admin",
    icon: ShieldCheck,
    description: "Complete operational control, master configuration, rates master, data restore",
    badgeColor: "bg-red-50 text-red-700 border-red-200",
    bgActiveColor: "bg-red-50/50 border-red-500 ring-2 ring-red-500/20",
    borderColor: "hover:border-red-300"
  },
  {
    role: "Admin",
    label: "Admin",
    icon: Settings,
    description: "Monitor sales volume, inventory analytics, paint delivery, and risk audits",
    badgeColor: "bg-violet-50 text-violet-700 border-violet-200",
    bgActiveColor: "bg-violet-50/50 border-violet-500 ring-2 ring-violet-500/20",
    borderColor: "hover:border-violet-300"
  },
  {
    role: "Sales Manager",
    label: "Sales Manager",
    icon: TrendingUp,
    description: "Allocate regional territory targets, review employee performance & field data",
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
    bgActiveColor: "bg-emerald-50/50 border-emerald-500 ring-2 ring-emerald-500/20",
    borderColor: "hover:border-emerald-300"
  },
  {
    role: "TSM",
    label: "TSM (Employee)",
    icon: User,
    description: "Submit route logs, record active collections, live geofenced client visits",
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
    bgActiveColor: "bg-blue-50/50 border-blue-500 ring-2 ring-blue-500/20",
    borderColor: "hover:border-blue-300"
  },
  {
    role: "Dealer",
    label: "Dealer Partner",
    icon: Paintbrush,
    description: "Place direct material bookings, print active ledgers, view accrued rebate schemes",
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
    bgActiveColor: "bg-amber-50/50 border-amber-600 ring-2 ring-amber-500/20",
    borderColor: "hover:border-amber-305"
  }
];

interface RoleSelectorProps {
  selectedRole: UserRole;
  onSelectRole: (role: UserRole) => void;
}

export default function RoleSelector({ selectedRole, onSelectRole }: RoleSelectorProps) {
  return (
    <div className="space-y-3.5">
      <div className="flex justify-between items-center select-none">
        <label className="text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
          SELECT YOUR WORKSPACE GATEWAY
        </label>
        <span className="text-[9px] bg-slate-100 border text-slate-500 font-bold px-2 py-0.5 rounded-md uppercase font-mono">
          5 Authenticated Roles
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-1 gap-2.5 max-h-72 overflow-y-auto pr-1">
        {ROLES.map((item) => {
          const isActive = selectedRole === item.role;
          const IconComponent = item.icon;

          return (
            <button
              key={item.role}
              type="button"
              onClick={() => onSelectRole(item.role)}
              className={`w-full text-left p-3.5 border rounded-2xl flex items-start gap-3.5 transition duration-200 ${
                isActive 
                  ? `${item.bgActiveColor} shadow-sm` 
                  : `bg-slate-50 hover:bg-white border-slate-200 ${item.borderColor}`
              }`}
            >
              <div className={`p-2.5 rounded-xl border ${
                isActive 
                  ? "bg-white text-slate-900 shadow-xs border-slate-100" 
                  : "bg-slate-100 text-slate-500 border-slate-200"
              } shrink-0`}>
                <IconComponent className="h-4.5 w-4.5" />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <span className={`text-xs font-black uppercase text-slate-900`}>
                    {item.label}
                  </span>
                  
                  {isActive && (
                    <span className="text-emerald-600 bg-emerald-50 border border-emerald-100 p-0.5 rounded-full shrink-0 animate-ping-once">
                      <Check className="h-3 w-3 stroke-[3]" />
                    </span>
                  )}
                </div>
                <p className="text-[10.5px] text-slate-500 mt-1 leading-normal font-sans font-medium line-clamp-2">
                  {item.description}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
