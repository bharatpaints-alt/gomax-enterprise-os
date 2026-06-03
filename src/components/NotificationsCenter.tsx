import React from "react";
import { Bell, ShieldAlert, BadgeCheck, DollarSign, RefreshCw, Star, HelpCircle } from "lucide-react";
import { Notification } from "../types";

interface NotificationsCenterProps {
  notifications: Notification[];
  onMarkAsRead: (id: string) => void;
  onClearAll: () => void;
}

export default function NotificationsCenter({ notifications, onMarkAsRead, onClearAll }: NotificationsCenterProps) {
  
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-4xl mx-auto text-slate-800 font-sans shadow-sm animate-fade-inEdge">
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-100 pb-4 mb-6 select-none">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center">
            <Bell className="h-5 w-5 text-blue-600" />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 h-4 w-4 bg-rose-600 rounded-full text-[9px] font-black text-white flex items-center justify-center animate-bounce leading-none shadow-xs">
                {unreadCount}
              </span>
            )}
          </div>
          <div>
            <h2 className="text-sm font-black uppercase tracking-wide text-slate-950">GoMax Activity Notification Center</h2>
            <p className="text-[11px] text-slate-500 font-medium">Audit system alerts, dynamic risk events, and cumulative slab bonus milestones.</p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={onClearAll}
            className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-55 text-slate-655 hover:text-slate-900 rounded-xl text-[10px] font-black uppercase tracking-wider transition shadow-2xs"
          >
            Clear Notifications Logs
          </button>
        </div>
      </div>

      <div className="space-y-3">
        {notifications.length === 0 ? (
          <div className="text-center py-12 italic text-slate-400 text-xs font-medium bg-slate-50 border border-slate-150 rounded-2xl">No active notifications logged in current session. Everything looks normal.</div>
        ) : (
          notifications.map((n) => {
            const isHigh = n.alertLevel === "high";
            const isMed = n.alertLevel === "medium";
            
            return (
              <div
                key={n.id}
                onClick={() => onMarkAsRead(n.id)}
                className={`p-4 rounded-xl border flex items-start gap-4 transition cursor-pointer ${
                  n.read 
                    ? "bg-slate-50/60 border-slate-200 opacity-65 shadow-2xs" 
                    : isHigh 
                      ? "bg-rose-50/70 border-rose-250 hover:bg-rose-50 shadow-sm" 
                      : isMed 
                        ? "bg-amber-50/70 border-amber-250 hover:bg-amber-50 shadow-sm"
                        : "bg-white border-slate-205 hover:bg-slate-50/50 shadow-sm"
                }`}
              >
                {/* Category Icon */}
                <div className={`p-2 rounded-xl shrink-0 mt-0.5 ${
                  isHigh 
                    ? "bg-rose-105 text-rose-700 border border-rose-200" 
                    : isMed 
                      ? "bg-amber-105 text-amber-700 border border-amber-200"
                      : "bg-blue-105 text-blue-700 border border-blue-200"
                }`}>
                  {n.category === "Payment" && <DollarSign className="h-4 w-4" />}
                  {n.category === "Scheme" && <Star className="h-4 w-4" />}
                  {n.category === "Return" && <RefreshCw className="h-4 w-4" />}
                  {n.category === "Onboarding" && <BadgeCheck className="h-4 w-4" />}
                  {!(["Payment", "Scheme", "Return", "Onboarding"].includes(n.category)) && <ShieldAlert className="h-4 w-4" />}
                </div>

                {/* Text Content */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 uppercase tracking-tight">{n.title}</span>
                    <span className="text-[9px] font-bold font-mono text-slate-455 uppercase">{n.timestamp?.substring(11, 16) || "Active"}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 leading-relaxed font-medium">{n.message}</p>
                </div>

                {/* Read indicator dots */}
                {!n.read && (
                  <span className="h-2.5 w-2.5 rounded-full bg-blue-600 self-center shrink-0 shadow-xs animate-pulse" />
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
