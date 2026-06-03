import React from "react";
import { Clock, AlertTriangle, XCircle, CheckCircle } from "lucide-react";
import { Dealer } from "../types";

interface IndexAgingCardsProps {
  dealers: Dealer[];
  selectedBucket: "all" | "current" | "delayed" | "atRisk" | "critical";
  setSelectedBucket: (bucket: "all" | "current" | "delayed" | "atRisk" | "critical") => void;
}

export default function AgingAnalyticsCards({
  dealers,
  selectedBucket,
  setSelectedBucket
}: IndexAgingCardsProps) {
  // Aggregate accounts & totals dynamically
  const sums = dealers.reduce(
    (acc, d) => {
      acc.current += d.aging.current;
      acc.delayed += d.aging.delayed;
      acc.atRisk += d.aging.atRisk;
      acc.critical += d.aging.critical;
      return acc;
    },
    { current: 0, delayed: 0, atRisk: 0, critical: 0 }
  );

  const buckets = [
    {
      id: "current" as const,
      name: "Current",
      duration: "0-30 D",
      amount: sums.current,
      color: "bg-emerald-500/80 shadow-[0_0_15px_rgba(16,185,129,0.15)]",
      textColor: "text-emerald-400",
      badgeColor: "bg-emerald-500/10 text-emerald-400",
      icon: CheckCircle,
      description: "Standard credit cycle"
    },
    {
      id: "delayed" as const,
      name: "Delayed",
      duration: "31-60 D",
      amount: sums.delayed,
      color: "bg-amber-500/80 shadow-[0_0_15px_rgba(245,158,11,0.15)]",
      textColor: "text-amber-400",
      badgeColor: "bg-amber-500/10 text-amber-400",
      icon: Clock,
      description: "Follow-ups ongoing"
    },
    {
      id: "atRisk" as const,
      name: "At Risk",
      duration: "61-90 D",
      amount: sums.atRisk,
      color: "bg-orange-500/80 shadow-[0_0_15px_rgba(249,115,22,0.15)]",
      textColor: "text-orange-400",
      badgeColor: "bg-orange-500/10 text-orange-400",
      icon: AlertTriangle,
      description: "Severe freeze logs"
    },
    {
      id: "critical" as const,
      name: "Critical",
      duration: "90+ D",
      amount: sums.critical,
      color: "bg-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.15)]",
      textColor: "text-red-400",
      badgeColor: "bg-red-500/10 text-red-400",
      icon: XCircle,
      description: "SAP supply locked"
    }
  ];

  const grandTotal = sums.current + sums.delayed + sums.atRisk + sums.critical;

  return (
    <div className="space-y-4">
      {/* Visual proportional structural bar chart from layout */}
      <div className="bg-brand-surface p-6 border border-white/5 rounded-lg flex flex-col">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-xs font-bold uppercase tracking-widest text-[#fafafa]">
            Aging Analytics Portfolio
          </h3>
          <span className="text-[10px] text-brand-accent font-mono">
            Proportional Visualizer
          </span>
        </div>
        
        {/* Graph representation */}
        <div className="h-16 flex items-end gap-3 px-2 mb-2">
          {buckets.map((b) => {
            const ratio = grandTotal > 0 ? (b.amount / grandTotal) : 0;
            const heightPct = Math.max(8, Math.round(ratio * 100));
            const isSelected = selectedBucket === b.id || selectedBucket === "all";

            return (
              <div 
                key={b.id} 
                onClick={() => setSelectedBucket(selectedBucket === b.id ? "all" : b.id)}
                className="flex-1 flex flex-col items-center gap-1.5 group cursor-pointer"
              >
                <div 
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t transition-all duration-300 ${b.color} ${
                    isSelected ? "opacity-100" : "opacity-25"
                  } hover:opacity-100`}
                />
              </div>
            );
          })}
        </div>
        
        {/* Small legend indicators */}
        <div className="flex justify-between text-[9px] font-mono text-[#a1a1aa] border-t border-white/5 pt-2">
          {buckets.map((b) => (
            <span key={b.id} className="uppercase">{b.duration}</span>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#fafafa]">
            Select Aging Segment Filter
          </h3>
        </div>
        
        <button
          onClick={() => setSelectedBucket("all")}
          className={`px-3 py-1 border text-[10px] font-mono font-bold uppercase tracking-wider transition-all ${
            selectedBucket === "all"
              ? "bg-brand-accent border-brand-accent text-black"
              : "bg-transparent text-[#a1a1aa] border-white/10 hover:text-[#fafafa] hover:border-white/20"
          }`}
        >
          Clear filters ({dealers.length})
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {buckets.map((b) => {
          const Icon = b.icon;
          const isSelected = selectedBucket === b.id;
          const percentage = grandTotal > 0 ? ((b.amount / grandTotal) * 100).toFixed(1) : "0.0";

          return (
            <button
              key={b.id}
              onClick={() => setSelectedBucket(isSelected ? "all" : b.id)}
              className={`text-left rounded-lg p-4 border transition-all duration-350 flex flex-col justify-between ${
                isSelected 
                  ? "bg-white/5 border-brand-accent ring-1 ring-brand-accent/30 shadow-[0_0_15px_rgba(6,182,212,0.1)]"
                  : "bg-brand-surface border-white/5 hover:border-white/10"
              }`}
            >
              <div className="w-full flex items-start justify-between gap-1.5">
                <div className="space-y-0.5">
                  <span className="text-[9px] font-mono text-[#a1a1aa] uppercase tracking-wider block">
                    {b.duration} duration
                  </span>
                  <h4 className="text-xs font-bold uppercase tracking-wide text-[#fafafa]">
                    {b.name}
                  </h4>
                </div>
                <div className={`px-1.5 py-0.5 rounded text-[9px] font-mono font-semibold ${b.badgeColor}`}>
                  {percentage}%
                </div>
              </div>

              <div className="mt-4 space-y-1">
                <p className="text-sm font-bold font-mono text-[#fafafa]">
                  ₹{(b.amount / 100000).toFixed(2)}L
                </p>
                <p className="text-[10px] text-[#a1a1aa] leading-tight line-clamp-1">
                  {b.description}
                </p>
              </div>

              <div className="mt-2.5 pt-2.5 border-t border-white/5 flex items-center gap-1.5 text-[9px] text-[#a1a1aa] font-mono">
                <Icon className={`h-3 w-3 ${b.textColor}`} />
                <span>Segment log logs</span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
