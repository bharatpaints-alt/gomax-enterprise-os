import React, { useState } from "react";
import { 
  FileText, 
  BarChart4, 
  TrendingUp, 
  PieChart, 
  UserCheck, 
  Download, 
  Percent
} from "lucide-react";
import { Order, Dealer, Employee } from "../types";

interface ReportsCenterProps {
  orders: Order[];
  dealers: Dealer[];
  employees: Employee[];
}

export default function ReportsCenter({ orders, dealers, employees }: ReportsCenterProps) {
  const [activeReportTab, setActiveReportTab] = useState<
    "sales" | "dealers" | "categories" | "employees" | "schemes"
  >("sales");

  // Dynamic Calculation metrics
  const totalInvoicedSales = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalBagsSold = orders.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalDealersOut = dealers.reduce((acc, curr) => acc + curr.outstanding, 0);

  const simulateDownload = (type: "PDF" | "Excel") => {
    alert(`Generating ${type} report payload... compiling operational databases, active ledger statements, and collections audit caches! Downloader initiated.`);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Welcoming Reports Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-205 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm select-none">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax Analytical Reports Terminal
          </span>
          <h2 className="text-sm font-black text-slate-905 mt-2 uppercase tracking-wide font-sans">Intelligence & Business Reports</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Generate territory sheets, assess customer purchase volumes, track Wall Putty and Tile Adhesive category shares, and audit monthly quotas.
          </p>
        </div>

        <div className="flex gap-2 font-sans select-none shrink-0 text-xs">
          <button
            type="button"
            onClick={() => simulateDownload("PDF")}
            className="px-4 py-2 bg-rose-600 hover:bg-rose-700 font-extrabold text-[#fafafa] text-[10.5px] uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-sm shadow-rose-100 transition"
          >
            <Download className="h-4 w-4 text-white" />
            <span>Export PDF</span>
          </button>
          
          <button
            type="button"
            onClick={() => simulateDownload("Excel")}
            className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 font-extrabold text-[#fafafa] text-[10.5px] uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-sm shadow-emerald-100 transition"
          >
            <Download className="h-4 w-4 text-white" />
            <span>Export Excel</span>
          </button>
        </div>
      </div>

      {/* 2. Central Analytics Selector */}
      <div className="p-1.5 items-center bg-slate-100 border border-slate-201 rounded-2xl flex flex-wrap gap-1 text-[11px] font-extrabold uppercase tracking-wider text-slate-700 select-none">
        {[
          { id: "sales", name: "Invoiced Sales", icon: BarChart4 },
          { id: "dealers", name: "Purchase Trends", icon: TrendingUp },
          { id: "categories", name: "Category Share", icon: PieChart },
          { id: "employees", name: "Employee Quota", icon: UserCheck },
          { id: "schemes", name: "Incentives Audit", icon: Percent }
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveReportTab(tab.id as any)}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-xl transition ${
                activeReportTab === tab.id 
                  ? "bg-blue-600 text-white font-extrabold shadow-sm" 
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/50"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          );
        })}
      </div>

      {/* 3. Render reports screens */}
      {activeReportTab === "sales" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 select-none font-sans">
          
          {/* Main Sales Trend - Left (8 cols) */}
          <div className="lg:col-span-8 p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
            <div className="flex justify-between items-center pb-3 border-b border-slate-100">
              <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <BarChart4 className="h-4.5 w-4.5 text-blue-600" />
                <span>Monthly Invoiced Sales Trend YTD</span>
              </h4>
              <span className="text-[10px] font-mono text-slate-400 font-bold">Guwahati circle, regions I - IV</span>
            </div>

            {/* SVG Visual graph */}
            <div className="pt-2 bg-slate-50 rounded-xl p-3 border border-slate-100">
              <svg className="w-full h-48" viewBox="0 0 600 160" preserveAspectRatio="none">
                <defs>
                  <linearGradient id="sales-glow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#2563eb" stopOpacity="0.15" />
                    <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <line x1="0" y1="20" x2="600" y2="20" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
                <line x1="0" y1="60" x2="600" y2="60" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
                <line x1="0" y1="100" x2="600" y2="100" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />
                <line x1="0" y1="140" x2="600" y2="140" stroke="rgba(0,0,0,0.04)" strokeWidth="1" />

                <path 
                  d="M 50 140 L 130 95 L 210 115 L 290 55 L 370 70 L 450 30 L 530 45 L 530 160 L 50 160 Z" 
                  fill="url(#sales-glow)" 
                />

                <path 
                  d="M 50 140 L 130 95 L 210 115 L 290 55 L 370 70 L 450 30 L 530 45" 
                  fill="none" 
                  stroke="#2563eb" 
                  strokeWidth="3.5" 
                  strokeLinecap="round"
                />

                <circle cx="50" cy="140" r="5" fill="#2563eb" />
                <circle cx="130" cy="95" r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
                <circle cx="210" cy="115" r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
                <circle cx="290" cy="55" r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
                <circle cx="370" cy="70" r="5" fill="#ffffff" stroke="#2563eb" strokeWidth="3" />
                <circle cx="450" cy="30" r="5" fill="#2563eb" />
                <circle cx="530" cy="45" r="5" fill="#2563eb" />
              </svg>
              <div className="flex justify-between items-center text-[9px] font-mono text-slate-450 px-3 mt-2 font-bold uppercase">
                <span>Nov (₹12L)</span>
                <span>Dec (₹18L)</span>
                <span>Jan (₹15L)</span>
                <span>Feb (₹28L)</span>
                <span>Mar (₹25L)</span>
                <span>Apr (₹38L)</span>
                <span>May (₹34L Current)</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border border-slate-201 rounded-xl text-[11px] font-medium leading-relaxed text-slate-600">
               📈 <b>May Cycle Analysis:</b> Cumulative orders invoiced stand at <b className="text-slate-900">₹{totalInvoicedSales.toLocaleString("en-IN")}</b> across <b className="text-slate-900">{totalBagsSold.toLocaleString()} bags</b> dispensed. Overall sales have achieved <b className="text-blue-700">112% region targets</b> prompted by high putty demands first reported on Silchar Expressway. 
            </div>
          </div>

          {/* Quick stats right - (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
              <h4 className="text-slate-905 text-xs font-black uppercase tracking-wider pb-2 border-b border-slate-100">Operational Invoiced Values</h4>
              
              <div className="space-y-3 font-mono text-[11px] font-semibold">
                <div className="flex justify-between py-2 border-b border-dashed border-slate-100">
                  <span className="text-slate-455 font-sans font-medium">Today's Draft Sales:</span>
                  <span className="text-blue-700 font-extrabold font-mono">₹12.98 Lakh</span>
                </div>
                <div className="flex justify-between py-2 border-b border-dashed border-slate-100">
                  <span className="text-slate-455 font-sans font-medium">MTD Dispatch Orders:</span>
                  <span className="text-slate-805 font-extrabold font-mono">₹{totalInvoicedSales.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-2 border-b border-dashed border-slate-100">
                  <span className="text-slate-455 font-sans font-medium">Uncollected Outstanding:</span>
                  <span className="text-rose-600 font-extrabold font-mono">₹{totalDealersOut.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between py-2 items-center">
                  <span className="text-slate-455 font-sans font-medium">Putty & Adhesive Ratio:</span>
                  <span className="text-emerald-700 font-extrabold font-mono bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-lg text-[10px]">72 : 28 Index</span>
                </div>
              </div>
            </div>

            <div className="p-5 bg-blue-50/50 border border-blue-150 rounded-2xl shadow-xs">
              <span className="text-[10px] text-blue-700 font-mono uppercase font-bold tracking-wider block pb-1">AI Suggestion Alert:</span>
              <p className="text-slate-600 text-[11px] leading-relaxed font-sans font-medium">
                "Gupta Paints and Kamakhya Traders show consistent reorder volumes over 1,000 bags. Push cumulative slab incentives to lock <b>2,000 bag advance contracts</b> representing monsoon schedules."
              </p>
            </div>
          </div>

        </div>
      )}

      {activeReportTab === "dealers" && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 font-sans select-none shadow-sm overflow-hidden animate-fade-in">
          <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider">Partner Purchase Trend Lines YTD</h4>
          
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[9px] font-mono text-slate-455 uppercase tracking-wider">
                  <th className="p-3 font-bold">Partner Store</th>
                  <th className="p-3 font-mono font-bold text-right">Invoiced MTD</th>
                  <th className="p-3 font-mono font-bold text-center">Bags Volume Achieved</th>
                  <th className="p-3 font-bold text-right">Outstanding Balances</th>
                  <th className="p-3 font-bold text-center">On-track Compliance</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px] font-semibold text-slate-705">
                {dealers.map(d => {
                  const dOrders = orders.filter(o => o.dealerId === d.id);
                  const bags = dOrders.reduce((sum, o) => sum + o.quantity, 0);
                  const val = dOrders.reduce((sum, o) => sum + o.totalAmount, 0);

                  return (
                    <tr key={d.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-3">
                        <span className="block font-black text-slate-900 font-sans">{d.name}</span>
                        <span className="text-[9px] text-slate-400 block font-mono font-bold leading-none mt-1">{d.location}</span>
                      </td>
                      <td className="p-3 text-right font-mono text-emerald-700 font-extrabold">
                        ₹{(val || (d.outstanding * 0.15)).toLocaleString("en-IN", {maximumFractionDigits: 0})}
                      </td>
                      <td className="p-3 text-center font-mono text-slate-800">
                        {(bags || Math.round(d.outstanding / 500)).toLocaleString()} Bags
                      </td>
                      <td className="p-3 text-right font-mono text-slate-900 font-black">
                        ₹{d.outstanding.toLocaleString("en-IN")}
                      </td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-bold uppercase tracking-wider border ${
                          d.paymentStatus === "On Track" 
                            ? "bg-emerald-50 border-emerald-250 text-emerald-700" 
                            : d.paymentStatus === "Delayed"
                            ? "bg-amber-50 border-amber-200 text-amber-700"
                            : "bg-rose-50 border-rose-200 text-rose-700 font-extrabold"
                        }`}>
                          {d.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReportTab === "categories" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 select-none">
          
          <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 font-sans shadow-sm select-none">
            <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider border-b border-slate-100 pb-2">Product Categories Shipment Ratio</h4>
            
            <div className="flex justify-center py-6">
              <svg className="w-48 h-48" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#f1f5f9" strokeWidth="20" />
                
                {/* Tile adhesive 40% (blue-600) */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="#2563eb" 
                  strokeWidth="20" 
                  strokeDasharray="100.5 251.2" 
                  strokeDashoffset="0" 
                  transform="rotate(-90 50 50)"
                />
                
                {/* Paints 35% (cyan-500) */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="#06b6d4" 
                  strokeWidth="20" 
                  strokeDasharray="87.9 251.2" 
                  strokeDashoffset="-100.5" 
                  transform="rotate(-90 50 50)"
                />
                
                {/* Putty 25% (emerald-600) */}
                <circle 
                  cx="50" 
                  cy="50" 
                  r="40" 
                  fill="none" 
                  stroke="#059669" 
                  strokeWidth="20" 
                  strokeDasharray="62.8 251.2" 
                  strokeDashoffset="-188.4" 
                  transform="rotate(-90 50 50)"
                />
              </svg>
            </div>

            <div className="grid grid-cols-3 gap-2 font-mono text-[10px] select-none text-slate-700">
              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 border border-slate-150 text-center font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-650 block mb-1.5" />
                <span className="font-sans text-[9px] text-slate-450 uppercase font-bold">Tile Adhesive</span>
                <span className="font-extrabold text-slate-900 mt-0.5">40% Share</span>
              </div>
              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 border border-slate-150 text-center font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-500 block mb-1.5" />
                <span className="font-sans text-[9px] text-slate-450 uppercase font-bold">Paints Coating</span>
                <span className="font-extrabold text-slate-900 mt-0.5">35% Share</span>
              </div>
              <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 border border-slate-150 text-center font-semibold">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-600 block mb-1.5" />
                <span className="font-sans text-[9px] text-slate-450 uppercase font-bold">Wall Putty</span>
                <span className="font-extrabold text-slate-900 mt-0.5">25% Share</span>
              </div>
            </div>
          </div>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 flex flex-col justify-between shadow-sm">
            <div className="space-y-1.5">
              <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider font-sans border-b border-slate-100 pb-2">Category Margins Audit</h4>
              <p className="text-[11px] text-slate-500 leading-relaxed font-sans font-medium">
                Acrylic emulsion pigments and Weathermax primers maintain highly attractive gross margins. Incentivize sub-dealers via specialized high-density <b>Wall Putty</b> co-branding schemes to drive downstream volume multipliers.
              </p>
            </div>

            <div className="space-y-2 font-sans text-xs">
              <div className="p-3.5 bg-slate-50 border border-slate-201 rounded-xl space-y-1 leading-normal font-medium text-slate-600">
                <span className="text-[10px] text-blue-700 uppercase font-mono font-bold leading-none block">Fast Moving Item:</span>
                <span className="text-slate-900 block font-extrabold leading-tight mt-1.5">GoMax Super White Putty (40 Kg Bag)</span>
                <span className="text-[10px] text-slate-450 font-mono block mt-1 font-semibold">Accounting for overall regional bulk orders of 950 Bags with zero transit failures reported.</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {activeReportTab === "employees" && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 font-sans select-none shadow-sm overflow-hidden">
          <h4 className="text-slate-905 text-xs font-black uppercase tracking-wider">TSM & Field Employee Performance Scoreboard</h4>
          
          <div className="overflow-x-auto text-xs">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[9px] font-mono text-slate-455 uppercase tracking-wider">
                  <th className="p-3 font-bold">Field Personnel</th>
                  <th className="p-3 font-bold">Territory Designation</th>
                  <th className="p-3 font-mono font-bold text-right">Target Quota</th>
                  <th className="p-3 font-mono font-bold text-right">Achieved MTD</th>
                  <th className="p-3 font-bold text-right">Quota Efficiency Rating</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-[11px] font-semibold text-slate-705">
                {employees.map(emp => {
                  const pct = Math.round((emp.mtdSales / emp.monthlyTarget) * 100);
                  return (
                    <tr key={emp.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-3">
                        <span className="block font-black text-slate-900 font-sans">{emp.name}</span>
                        <span className="text-[9px] text-slate-400 block font-mono font-bold leading-none mt-1">{emp.mobile}</span>
                      </td>
                      <td className="p-3">
                        <span className="block text-slate-800 font-extrabold">{emp.designation}</span>
                        <span className="text-[9px] text-slate-400 block font-mono font-bold leading-none mt-1">{emp.territory}</span>
                      </td>
                      <td className="p-3 text-right font-mono text-slate-500">₹{emp.monthlyTarget.toLocaleString()}</td>
                      <td className="p-3 text-right font-mono text-emerald-700 font-black">₹{emp.mtdSales.toLocaleString()}</td>
                      <td className="p-3 text-right whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[9px] font-mono font-black border ${
                          pct >= 90 
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                            : pct >= 70 
                            ? "bg-blue-50 border-blue-200 text-blue-700" 
                            : "bg-rose-50 border-rose-250 text-rose-700"
                        }`}>
                          {pct}% Quota Achieved
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReportTab === "schemes" && (
        <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 font-sans select-none shadow-sm">
          <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider border-b border-slate-100 pb-2">Incentive Schemes Impact Audit Ledger</h4>
          
          <div className="p-4 bg-slate-50 border border-slate-201 rounded-xl space-y-3 leading-normal font-medium text-slate-600">
            <span className="text-[10px] text-blue-700 font-mono uppercase font-black leading-none tracking-wider block">Audit Insights:</span>
            <p className="text-slate-600 text-[11px] leading-relaxed">
              Overall scheme adoption rate stands at <b>84%</b> across assigned general dealer pools. <b>Kamakhya Traders</b> achieved Tier-II slab benefit, prompting a <b>15% reorder transaction frequency increase</b>. Proposed next target: Launch putty volume booster for Silchar Highway.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 font-mono text-[11px] text-slate-700">
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-slate-450 text-[9px] block font-sans uppercase font-bold">Sovereign Schemes Enrollment:</span>
              <span className="text-slate-900 font-black text-sm block">4 / 5 Active Dealers</span>
              <span className="text-[9.5px] text-slate-450 font-sans block font-bold">90% compliance coverage</span>
            </div>
            <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-slate-455 text-[9px] block font-sans uppercase font-bold">Total Cashback Paid MTD:</span>
              <span className="text-emerald-700 font-black text-sm block">₹1,18,500 Ledger Credits</span>
              <span className="text-[9.5px] text-slate-450 font-sans block font-bold">Reduced partner outstanding by 4.2%</span>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
