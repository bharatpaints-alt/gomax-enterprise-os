import React from "react";
import { Dealer } from "../types";

interface KpisProps {
  dealers: Dealer[];
}

export default function CollectionVaultKpis({ dealers }: KpisProps) {
  // Compute dynamic financial metrics from active dealers list
  const totalOutstanding = dealers.reduce((acc, curr) => acc + curr.outstanding, 0);
  
  // Average DSO is weighted or simple average of dealers
  const avgDso = Math.round(dealers.reduce((acc, curr) => acc + curr.dso, 0) / (dealers.length || 1));
  const badDebtProportion = 1.2; // preseeded standard proportion

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
      {/* 1. Total Outstanding Receivable Vault */}
      <div className="bg-brand-surface p-5 border border-white/5 rounded-lg flex flex-col justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a1a1aa] mb-1 font-mono font-semibold">
            Total Outstanding
          </p>
          <p className="text-2xl font-semibold tracking-tighter text-[#fafafa] font-sans">
            ₹{(totalOutstanding / 10000000).toFixed(4)} <span className="text-xs font-normal text-[#a1a1aa]">Cr</span>
          </p>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <p className="text-[10px] text-emerald-450 text-emerald-400 font-medium">
            ▼ 4.2% Exposure
          </p>
          <p className="text-[9px] font-mono text-[#a1a1aa]">
            GHY Circle
          </p>
        </div>
      </div>

      {/* 2. Days Sales Outstanding (DSO) */}
      <div className="bg-brand-surface p-5 border border-white/5 rounded-lg flex flex-col justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a1a1aa] mb-1 font-mono font-semibold">
            DSO (Metric)
          </p>
          <p className="text-2xl font-semibold tracking-tighter text-[#fafafa] font-sans">
            {avgDso} <span className="text-xs font-normal text-[#a1a1aa]">Days</span>
          </p>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <p className="text-[10px] text-amber-500 font-medium">
            Avg Cycle: Warning
          </p>
          <p className="text-[9px] font-mono text-[#a1a1aa]">
            Target &lt; 40
          </p>
        </div>
      </div>

      {/* 3. Insurance Coverage Shield Ratio */}
      <div className="bg-brand-surface p-5 border border-white/5 rounded-lg flex flex-col justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a1a1aa] mb-1 font-mono font-semibold">
            Risk Coverage
          </p>
          <p className="text-2xl font-semibold tracking-tighter text-[#fafafa] font-sans">
            84%
          </p>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <p className="text-[10px] text-brand-accent font-medium uppercase tracking-tight">
            Insured Credit Ratio
          </p>
          <p className="text-[9px] font-mono text-[#a1a1aa]">
            ECGC Active
          </p>
        </div>
      </div>

      {/* 4. Bad Debt Provisions */}
      <div className="bg-brand-surface p-5 border border-white/5 rounded-lg flex flex-col justify-between">
        <div>
          <p className="text-[10px] uppercase tracking-widest text-[#a1a1aa] mb-1 font-mono font-semibold">
            Bad Debt Ratio
          </p>
          <p className="text-2xl font-semibold tracking-tighter text-[#fafafa] font-sans">
            {badDebtProportion.toFixed(1)}%
          </p>
        </div>
        <div className="flex items-center justify-between mt-3 pt-3 border-t border-white/5">
          <p className="text-[10px] text-emerald-450 text-emerald-400 font-medium">
            Industry Avg: 1.8%
          </p>
          <p className="text-[9px] font-mono text-[#a1a1aa]">
            Safe Boundary
          </p>
        </div>
      </div>
    </div>
  );
}
