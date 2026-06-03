import React, { useState } from "react";
import { Coins, FileSpreadsheet, Search, TrendingUp, AlertOctagon, ArrowUpRight, ArrowDownLeft, Receipt, BadgeAlert, HelpCircle } from "lucide-react";
import { Dealer, Order, LedgerEntry, PaymentFeedItem, ReturnRequest } from "../types";

interface DealerLedgerViewProps {
  dealers: Dealer[];
  orders: Order[];
  ledgers: Record<string, LedgerEntry[]>;
  payments: PaymentFeedItem[];
  returns: ReturnRequest[];
}

export default function DealerLedgerView({ dealers, orders, ledgers, payments, returns }: DealerLedgerViewProps) {
  const [selectedDealerId, setSelectedDealerId] = useState("");

  const activeDealerId = selectedDealerId || (dealers.length > 0 ? dealers[0].id : "");
  const activeDealer = dealers.find((d) => d.id === activeDealerId);

  const activeLedger = activeDealerId ? (ledgers[activeDealerId] || []) : [];
  const activeOrders = activeDealerId ? orders.filter((o) => o.dealerId === activeDealerId) : [];
  const activePayments = activeDealerId && activeDealer ? payments.filter((p) => p.dealerName === activeDealer.name) : [];
  const activeReturns = activeDealerId ? returns.filter((r) => r.dealerId === activeDealerId) : [];

  // Sum calculations
  const totalInvoiced = activeOrders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalPaid = activePayments.filter(p => p.status === "Cleared").reduce((acc, curr) => acc + curr.amount, 0);
  const totalCredited = activeLedger.filter(l => l.type === "Credit Note").reduce((acc, curr) => acc + curr.credit, 0);

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Selection & Header */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-900 flex items-center gap-2">
            <FileSpreadsheet className="h-5 w-5 text-blue-600" />
            GoMax Enterprise Dealer Statement Ledger
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5">Audit complete invoice debit logs, credit adjustments, and bad-debt risk levels in real-time.</p>
        </div>

        <div>
          <select
            value={activeDealerId}
            onChange={(e) => setSelectedDealerId(e.target.value)}
            className="w-full md:w-64 px-3 py-2 text-xs rounded-xl border border-slate-200 bg-slate-50 text-slate-800 focus:outline-none focus:border-blue-600 transition"
          >
            {dealers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.name} (Outstanding: ₹{(d.outstanding / 100000).toFixed(2)}L)
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeDealer ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* A. LEFT COLUMN - PROFILE METRICS (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Account Card */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-blue-600" />
              <div className="border-b border-slate-100 pb-2.5">
                <span className={`px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wider float-right ${
                  activeDealer.paymentStatus === "On Track" 
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                    : activeDealer.paymentStatus === "Delayed"
                      ? "bg-amber-50 text-amber-700 border border-amber-200"
                      : "bg-rose-50 text-rose-700 border border-rose-200"
                }`}>
                  {activeDealer.paymentStatus}
                </span>
                <h3 className="text-xs font-black text-slate-900 tracking-wider truncate uppercase">{activeDealer.name}</h3>
                <p className="text-[10px] text-slate-400 mt-0.5">{activeDealer.owner} • {activeDealer.location}</p>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">GSTIN Registration</span>
                  <span className="font-mono font-bold text-slate-700">{activeDealer.gstIn || "Pending Verification"}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Insured Coverage</span>
                  <span className="text-blue-700 block font-extrabold">{activeDealer.isInsured ? "84% Insured (ECGC)" : "No Cover"}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Credit limit</span>
                  <span className="font-mono text-slate-700 font-bold">₹{activeDealer.creditLimit?.toLocaleString("en-IN")}</span>
                </div>
                <div>
                  <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Risk score index</span>
                  <span className={`font-mono font-bold ${activeDealer.riskScore > 70 ? "text-rose-600" : "text-emerald-600"}`}>
                    {activeDealer.riskScore}/100 {activeDealer.riskScore > 70 ? "HIGH RISK" : "MINIMAL RISK"}
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 border border-slate-200 p-3 rounded-xl">
                <span className="text-[9px] font-mono text-slate-400 uppercase tracking-wider block">Core Notes / Risk Assessment</span>
                <p className="text-[10px] text-slate-600 leading-relaxed mt-1 font-sans">{activeDealer.notes}</p>
              </div>
            </div>

            {/* Aging Buckets ledger widget */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3.5 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">Outstanding Aging Buckets</h4>
              
              <div className="space-y-2 font-mono text-[11px]">
                <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <span className="text-slate-500 font-sans">0-30 Days (Current)</span>
                  <span className="text-slate-800 font-bold">₹{activeDealer.aging.current.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center bg-emerald-50/50 p-2 rounded-lg border border-emerald-100 text-emerald-700">
                  <span className="font-sans">31-45 Days (Delayed)</span>
                  <span className="font-bold">₹{activeDealer.aging.delayed.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center bg-amber-50/50 p-2 rounded-lg border border-amber-100 text-amber-700">
                  <span className="font-sans">46-60 Days (Alert)</span>
                  <span className="font-bold">₹{activeDealer.aging.atRisk.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center bg-orange-50/50 p-2 rounded-lg border border-orange-100 text-orange-700">
                  <span className="font-sans">61-90 Days (Critical)</span>
                  <span className="font-bold">₹{activeDealer.aging.critical.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center bg-rose-50 p-2 rounded-lg border border-rose-200 text-rose-700">
                  <span className="font-sans font-bold">90+ Days (Legal Hold)</span>
                  <span className="font-bold">₹{activeDealer.aging.overdue90.toLocaleString("en-IN")}</span>
                </div>
              </div>

              <div className="p-3 bg-rose-50 border border-rose-100 rounded-xl flex items-start gap-2.5">
                <AlertOctagon className="h-4 w-4 text-rose-600 shrink-0 mt-0.5" />
                <p className="text-[9px] text-slate-500 leading-normal font-sans">
                  Accounts exceeding 45 days aging are restricted in GoMax central billing system from placing further credit dispatches without territory manager verification.
                </p>
              </div>
            </div>

            {/* Core Last Interactions */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-3 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-2">Last Payment & Invoice Details</h4>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Last Recd Cash amount:</span>
                  <span className="font-mono text-blue-700 font-black">₹{activeDealer.lastPayment.amount.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Last payment date:</span>
                  <span className="font-mono text-slate-700 font-bold">{activeDealer.lastPayment.date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment Gateway route:</span>
                  <span className="px-1.5 py-0.5 rounded bg-blue-50 border border-blue-100 text-blue-700 text-[9px] font-bold font-mono uppercase">{activeDealer.lastPayment.type}</span>
                </div>
              </div>
            </div>

          </div>

          {/* B. RIGHT COLUMN - LEDGER TRANSACTIONS & DETAILS (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Account ledger summary row */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Opening Balance</span>
                <span className="text-md font-bold font-mono block mt-1 text-slate-800">₹{activeDealer.openingBalance?.toLocaleString("en-IN") || "₹0"}</span>
              </div>
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
                <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider block">Invoiced Out (+)</span>
                <span className="text-md font-bold font-mono text-rose-600 block mt-1">+ ₹{totalInvoiced.toLocaleString("en-IN")}</span>
              </div>
              <div className="p-4 rounded-2xl bg-blue-50 border border-blue-100">
                <span className="text-[10px] font-mono text-blue-700 uppercase tracking-wider font-extrabold block">Current Net Outstanding</span>
                <span className="text-md font-black font-mono block mt-1 text-blue-900">₹{activeDealer.outstanding.toLocaleString("en-IN")}</span>
              </div>
            </div>

            {/* Core Ledger statement list */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 mb-3">
                Ledger Statement Audit Trail
              </h4>

              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-[11px]">
                  <thead>
                    <tr className="border-b border-slate-100 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                      <th className="py-2.5">Date / Voucher</th>
                      <th className="py-2.5">Description / Mode</th>
                      <th className="py-2.5 text-right">Debit Amt (+)</th>
                      <th className="py-2.5 text-right">Credit Amt (-)</th>
                      <th className="py-2.5 text-right">Running Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {activeLedger.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-6 text-center font-sans text-slate-400 italic">No accounting transactions logged.</td>
                      </tr>
                    ) : (
                      activeLedger.map((l) => {
                        const isInvoice = l.type === "Invoice" || l.type === "Opening" || l.type === "Debit Note";
                        return (
                          <tr key={l.id} className="hover:bg-slate-50/50 transition duration-150">
                            <td className="py-3">
                              <span className="block font-sans font-bold text-slate-800">{l.date}</span>
                              <span className="text-[9px] text-slate-400 block uppercase font-mono">{l.referenceNo}</span>
                            </td>
                            <td className="py-3">
                              <div className="flex items-center gap-1.5 font-sans">
                                {isInvoice ? (
                                  <ArrowUpRight className="h-4 w-4 text-rose-500 shrink-0" />
                                ) : (
                                  <ArrowDownLeft className="h-4 w-4 text-emerald-500 shrink-0" />
                                )}
                                <div>
                                  <span className="block font-bold text-slate-900">{l.description}</span>
                                  <span className="text-[8px] font-mono text-slate-500 block uppercase bg-slate-100 border border-slate-200 rounded px-1 w-max">{l.type}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3 text-right text-rose-600 font-bold">
                              {l.debit > 0 ? `₹${l.debit.toLocaleString("en-IN")}` : "—"}
                            </td>
                            <td className="py-3 text-right text-emerald-600 font-bold">
                              {l.credit > 0 ? `₹${l.credit.toLocaleString("en-IN")}` : "—"}
                            </td>
                            <td className="py-3 text-right text-slate-900 font-extrabold">
                              ₹{l.balance.toLocaleString("en-IN")}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Return claims table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 border-b border-slate-100 pb-3 mb-3">
                Commercial Return Policy Adjustments
              </h4>
              <div className="overflow-x-auto text-[11px]">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-100 text-[9px] font-mono text-slate-400 uppercase tracking-widest">
                      <th className="py-2.5">Voucher Date</th>
                      <th className="py-2.5">Item Return Details</th>
                      <th className="py-2.5 text-center" style={{ width: "90px" }}>Quantity</th>
                      <th className="py-2.5">Return Claim Reason</th>
                      <th className="py-2.5 text-center">Receipt Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {activeReturns.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-4 text-center text-slate-400 italic">No active product return requests recorded.</td>
                      </tr>
                    ) : (
                      activeReturns.map((r) => (
                        <tr key={r.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-3 font-mono text-slate-600">{r.returnDate}</td>
                          <td className="py-3">
                            <span className="block font-bold text-slate-800">{r.product}</span>
                            <span className="text-[9px] text-slate-400 font-mono block">Inv ref: {r.invoiceNo}</span>
                          </td>
                          <td className="py-3 font-mono text-center text-slate-700">{r.quantity} bags</td>
                          <td className="py-3 text-slate-500 text-[10px] leading-relaxed">{r.reason}</td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-bold font-sans uppercase tracking-wider ${
                              r.approvalStatus === "Approved" 
                                ? "bg-emerald-50 text-emerald-700 border border-emerald-250" 
                                : "bg-amber-50 text-amber-700 border border-amber-250"
                            }`}>
                              {r.approvalStatus}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

          </div>

        </div>
      ) : (
        <div className="p-12 text-center italic text-slate-400">No active dealers register loaded.</div>
      )}

    </div>
  );
}
