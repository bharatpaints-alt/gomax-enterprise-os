import React, { useState } from "react";
import { 
  Search, 
  MapPin, 
  Phone, 
  User, 
  Coins, 
  ChevronDown, 
  ChevronUp, 
  MessageSquare, 
  CreditCard,
  UserX,
  X
} from "lucide-react";
import { Dealer } from "../types";

interface DealersTableProps {
  dealers: Dealer[];
  selectedBucket: "all" | "current" | "delayed" | "atRisk" | "critical";
  onSendReminder: (dealer: Dealer) => void;
  onRecordPayment: (dealerId: string, amount: number, mode: string) => void;
  onUpdateNotes: (dealerId: string, notes: string) => void;
}

export default function DealersTable({
  dealers,
  selectedBucket,
  onSendReminder,
  onRecordPayment,
  onUpdateNotes
}: DealersTableProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedDealer, setExpandedDealer] = useState<string | null>(null);
  
  // States for Quick Payment Reconciliation Dialogue
  const [payDealerId, setPayDealerId] = useState<string | null>(null);
  const [paymentAmount, setPaymentAmount] = useState("");
  const [paymentMode, setPaymentMode] = useState<"RTGS" | "Cheque" | "UPI" | "NEFT">("RTGS");

  // Filter dealers list by search & active bucket selection
  const filteredDealers = dealers.filter((d) => {
    // 1. Filter by text search
    const matchesSearch = 
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.owner.toLowerCase().includes(searchQuery.toLowerCase()) ||
      d.location.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    // 2. Filter by aging category selection
    if (selectedBucket === "all") return true;
    if (selectedBucket === "current") return d.aging.current > 0;
    if (selectedBucket === "delayed") return d.aging.delayed > 0;
    if (selectedBucket === "atRisk") return d.aging.atRisk > 0;
    if (selectedBucket === "critical") return d.aging.critical > 0;

    return true;
  });

  const getStatusBadge = (status: string, dso: number) => {
    switch (status) {
      case "On Track":
        return <span className="px-2.5 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-xl text-[10px] font-extrabold uppercase tracking-wide">On Track</span>;
      case "Delayed":
        return <span className="px-2.5 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-xl text-[10px] font-extrabold uppercase tracking-wide">AT RISK ({dso}D)</span>;
      case "Critical":
        return <span className="px-2.5 py-1 bg-rose-50 text-rose-700 border border-rose-200 rounded-xl text-[10px] font-extrabold uppercase tracking-wide">CRITICAL ({dso}D)</span>;
      default:
        return null;
    }
  };

  const toggleExpand = (id: string) => {
    setExpandedDealer(expandedDealer === id ? null : id);
  };

  const handleClearancePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!payDealerId || !paymentAmount) return;
    onRecordPayment(payDealerId, Number(paymentAmount), paymentMode);
    setPayDealerId(null);
    setPaymentAmount("");
  };

  return (
    <div className="space-y-4 text-slate-800">
      {/* Table search utility & metadata bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-96">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search Dealer networks, Proprietors, Cities..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 text-xs font-sans rounded-xl bg-white border border-slate-205 text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-blue-500 transition shadow-xs"
          />
        </div>

        <div className="text-[10px] font-extrabold font-mono text-slate-500 uppercase tracking-wide">
          Files Ledger: <span className="text-slate-900 font-bold font-mono">{filteredDealers.length}</span> / <span className="text-slate-500 font-mono">{dealers.length}</span> entries listed
        </div>
      </div>

      {/* Grid Canvas Table Container */}
      <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs font-medium">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[9px] uppercase text-slate-500 tracking-wider">
                <th className="py-4 px-6 font-bold">Dealer Identity</th>
                <th className="py-4 px-4 font-bold text-center">Status</th>
                <th className="py-4 px-4 font-bold text-right">Outstanding</th>
                <th className="py-4 px-4 font-bold text-center">Velocity (DSO)</th>
                <th className="py-4 px-4 font-bold text-center">Risk Index</th>
                <th className="py-4 px-6 font-bold text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredDealers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400 font-sans text-xs font-medium">
                    <UserX className="h-8 w-8 mx-auto mb-3 text-slate-300" />
                    No active account files match your segment filter.
                  </td>
                </tr>
              ) : (
                filteredDealers.map((d) => {
                  const isExpanded = expandedDealer === d.id;
                  const riskLevel = d.riskScore;

                  return (
                    <React.Fragment key={d.id}>
                      <tr className={`hover:bg-slate-50/50 transition border-b border-slate-100 ${isExpanded ? 'bg-slate-50/70' : ''}`}>
                        {/* 1. Name and Metadata */}
                        <td className="py-4 px-6">
                          <div className="flex items-start gap-3">
                            <button 
                              onClick={() => toggleExpand(d.id)}
                              className="text-slate-400 hover:text-slate-900 transition mt-0.5"
                            >
                              {isExpanded ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
                            </button>
                            <div className="space-y-0.5">
                              <h4 
                                className="text-xs font-bold text-slate-900 hover:text-blue-600 cursor-pointer transition-colors" 
                                onClick={() => toggleExpand(d.id)}
                              >
                                {d.name}
                              </h4>
                              <div className="flex items-center gap-2 text-[10px] text-slate-450 font-mono font-bold leading-none">
                                <span className="flex items-center gap-1">
                                  <MapPin className="h-3 w-3 text-slate-400" />
                                  {d.location}
                                </span>
                                <span>•</span>
                                <span>ID: {d.id}</span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* 2. Status Badge */}
                        <td className="py-4 px-4 text-center">
                          {getStatusBadge(d.paymentStatus, d.dso)}
                        </td>

                        {/* 3. Outstanding Balances */}
                        <td className="py-4 px-4 text-right font-mono text-xs font-bold text-slate-900">
                          ₹{d.outstanding.toLocaleString("en-IN")}
                        </td>

                        {/* 4. Days Sales Outstanding */}
                        <td className="py-4 px-4 text-center font-mono text-xs text-slate-650 font-semibold">
                          {d.dso} Days
                        </td>

                        {/* 5. Risk index */}
                        <td className="py-4 px-4 text-center">
                          <span className={`inline-block px-2.5 py-0.5 rounded-xl text-[10px] font-mono border font-extrabold ${
                            riskLevel < 40 
                              ? "text-emerald-700 bg-emerald-50 border-emerald-200" 
                              : riskLevel < 75 
                                ? "text-amber-700 bg-amber-50 border-amber-200" 
                                : "text-rose-700 bg-rose-50 border-rose-200"
                          }`}>
                            {riskLevel}%
                          </span>
                        </td>

                        {/* 6. Strategic quick actions */}
                        <td className="py-4 px-6 text-right">
                          <div className="flex items-center justify-end gap-3 font-semibold text-[10px] uppercase tracking-wider select-none">
                            {/* Send reminder */}
                            <button
                              onClick={() => onSendReminder(d)} 
                              title="Send Reminder Alert"
                              className="border border-slate-200 hover:bg-slate-50 text-slate-550 hover:text-slate-800 px-2.5 py-1.5 font-bold rounded-lg transition"
                            >
                              Alert
                            </button>

                            {/* Reconcile payment receipt */}
                            <button
                              onClick={() => setPayDealerId(d.id)}
                              title="Post Repayment Posting"
                              className="bg-blue-600 hover:bg-blue-700 text-white px-2.5 py-1.5 font-black rounded-lg transition shadow-xs"
                            >
                              Clearance
                            </button>

                            <button 
                              onClick={() => toggleExpand(d.id)}
                              className="text-slate-400 hover:text-slate-700 font-mono text-[9px] transition"
                            >
                              [{isExpanded ? "Hide" : "Audit"}]
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Expanded Dossier panel */}
                      {isExpanded && (
                        <tr>
                          <td colSpan={6} className="bg-slate-50/55 p-6 border-b border-slate-100 space-y-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-slate-800">
                              
                              {/* Left quadrant */}
                              <div className="space-y-2.5">
                                <h5 className="text-[10px] font-mono font-extrabold text-blue-600 uppercase tracking-widest">
                                  Dealership Dossier
                                </h5>
                                <div className="space-y-2 text-xs text-slate-550">
                                  <div className="flex items-center gap-2">
                                    <User className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Owner: <strong className="text-slate-900 font-bold">{d.owner}</strong></span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Phone: <strong className="text-slate-900 font-bold font-mono">{d.phone}</strong></span>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <CreditCard className="h-3.5 w-3.5 text-slate-400" />
                                    <span>Risk Limit: <strong className="text-slate-900 font-bold font-mono">₹{d.creditLimit.toLocaleString("en-IN")}</strong></span>
                                  </div>
                                </div>
                              </div>

                              {/* Middle quadrant */}
                              <div className="space-y-2.5">
                                <h5 className="text-[10px] font-mono font-extrabold text-blue-600 uppercase tracking-widest">
                                  Aging Ledger Structure
                                </h5>
                                <div className="grid grid-cols-2 gap-2 text-[11px] font-mono text-slate-500 font-medium">
                                  <div className="p-2 rounded-xl bg-white border border-slate-200 flex justify-between">
                                    <span>0-30 days:</span>
                                    <span className="text-slate-900 font-bold">₹{d.aging.current.toLocaleString("en-IN")}</span>
                                  </div>
                                  <div className="p-2 rounded-xl bg-white border border-slate-200 flex justify-between">
                                    <span className="text-amber-700 font-bold">31-60 days:</span>
                                    <span className="text-amber-700 font-bold">₹{d.aging.delayed.toLocaleString("en-IN")}</span>
                                  </div>
                                  <div className="p-2 rounded-xl bg-white border border-slate-200 flex justify-between">
                                    <span className="text-orange-700 font-bold font-mono">61-90 days:</span>
                                    <span className="text-orange-700 font-extrabold font-mono">₹{d.aging.atRisk.toLocaleString("en-IN")}</span>
                                  </div>
                                  <div className="p-2 rounded-xl bg-white border border-slate-200 flex justify-between">
                                    <span className="text-rose-700 font-extrabold font-mono">90+ days:</span>
                                    <span className="text-rose-700 font-extrabold font-mono">₹{d.aging.critical.toLocaleString("en-IN")}</span>
                                  </div>
                                </div>
                              </div>

                              {/* Right Quadrant */}
                              <div className="space-y-2.5">
                                <h5 className="text-[10px] font-mono font-extrabold text-rose-600 uppercase tracking-widest">
                                  Disputed Ledger logs
                                </h5>
                                <div className="space-y-2 text-xs text-slate-550">
                                  <div className="p-3 rounded-xl bg-white border border-slate-200 text-[11px]">
                                    <div className="flex justify-between font-mono text-[10px] mb-1 font-bold">
                                      <span>Disputed Balance:</span>
                                      <span className="text-rose-700 font-bold font-mono">₹{d.disputedAmount.toLocaleString("en-IN")}</span>
                                    </div>
                                    <p className="font-sans text-slate-700 font-medium italic">{d.notes || "No active billing disputes flagged."}</p>
                                  </div>

                                  <div className="mt-2 text-xs">
                                    <input
                                      type="text"
                                      placeholder="Press Enter to update audit comments..."
                                      defaultValue={d.notes}
                                      onKeyDown={(e) => {
                                        if (e.key === "Enter") {
                                          onUpdateNotes(d.id, (e.target as HTMLInputElement).value);
                                        }
                                      }}
                                      className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-205 text-slate-800 font-medium focus:outline-none focus:border-blue-500 transition"
                                    />
                                  </div>
                                </div>
                              </div>

                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Record Receipt Reconciliation Modal Dialogue */}
      {payDealerId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl space-y-4 text-slate-800">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Coins className="h-4.5 w-4.5 text-blue-600" />
                <h3 className="font-black text-slate-900 text-xs uppercase tracking-wide">
                  Reconcile Direct Receipt
                </h3>
              </div>
              <button 
                onClick={() => setPayDealerId(null)}
                className="text-slate-400 hover:text-slate-700 transition"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleClearancePayment} className="space-y-4 text-xs font-semibold">
              <div>
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                  Dealer Target Identity
                </label>
                <div className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs font-bold text-slate-900">
                  {dealers.find((dl) => dl.id === payDealerId)?.name}
                </div>
              </div>

              <div>
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                  Amount to Clear (₹)
                </label>
                <input
                  type="number"
                  placeholder="e.g. 500000"
                  required
                  value={paymentAmount}
                  focused="true"
                  onChange={(e) => setPaymentAmount(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-205 font-mono text-xs text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono text-slate-500 uppercase tracking-widest mb-1.5">
                  Repayment Clearing Mode
                </label>
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {["RTGS", "Cheque", "UPI", "NEFT"].map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setPaymentMode(mode as any)}
                      className={`py-2 px-1 rounded-xl text-[11px] font-bold tracking-wider transition uppercase ${
                        paymentMode === mode
                          ? "bg-blue-600 text-white font-black"
                          : "bg-slate-50 border border-slate-205 text-slate-500 font-bold hover:bg-slate-100 hover:text-slate-950"
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex justify-end gap-3 font-sans">
                <button
                  type="button"
                  onClick={() => setPayDealerId(null)}
                  className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-500 transition uppercase font-black text-[10px] tracking-wide"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-[10px] transition uppercase tracking-wide shadow-xs"
                >
                  Reconcile Ledger
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
