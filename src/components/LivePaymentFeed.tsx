import React, { useState } from "react";
import { 
  CheckCircle,
  Clock,
  PlayCircle,
  Send
} from "lucide-react";
import { PaymentFeedItem, Dealer } from "../types";

interface LivePaymentFeedProps {
  payments: PaymentFeedItem[];
  dealers: Dealer[];
  onAddPayment: (payment: Omit<PaymentFeedItem, "id" | "timestamp">) => void;
}

export default function LivePaymentFeed({
  payments,
  dealers,
  onAddPayment
}: LivePaymentFeedProps) {
  const [selectedDealerId, setSelectedDealerId] = useState("");
  const [customAmount, setCustomAmount] = useState("");
  const [selectedMode, setSelectedMode] = useState<"RTGS" | "Cheque" | "UPI" | "NEFT">("RTGS");
  const [simStatus, setSimStatus] = useState<"Cleared" | "Pending">("Cleared");
  const [showSimForm, setShowSimForm] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDealerId || !customAmount) return;

    const dealer = dealers.find((d) => d.id === selectedDealerId);
    if (!dealer) return;

    const ref = `${selectedMode}${Math.floor(10000000 + Math.random() * 90000000)}`;

    onAddPayment({
      dealerName: dealer.name,
      amount: Number(customAmount),
      mode: selectedMode,
      referenceNumber: ref,
      status: simStatus
    });

    // Reset simulator inputs
    setCustomAmount("");
    setShowSimForm(false);
  };

  return (
    <div className="bg-white p-6 border border-slate-200 rounded-2xl flex flex-col space-y-4 font-sans select-none shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
            Live Payment Feed
          </h3>
          <p className="text-[10px] text-slate-500 mt-1 leading-normal">
            Real-time receipt clearances logged in active territory circle.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowSimForm(!showSimForm)}
          className="text-[10px] border border-slate-200 text-slate-700 hover:border-blue-300 hover:text-blue-600 tracking-wider font-bold uppercase px-3 py-1.5 rounded-xl hover:bg-blue-50 transition flex items-center gap-1.5"
        >
          <PlayCircle className="h-3.5 w-3.5" />
          <span>Simulate Receipt</span>
        </button>
      </div>

      {/* Simulator Overlay/Form Panel */}
      {showSimForm && (
        <form onSubmit={handleSubmit} className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-3.5 font-sans">
          <div className="flex items-center justify-between">
            <h4 className="text-[10.5px] font-mono font-bold text-blue-700 uppercase tracking-wider">
              Ledger Receipt Simulator
            </h4>
            <span className="text-[9px] font-mono text-slate-400 uppercase">
              Proxy Gate
            </span>
          </div>

          <div className="space-y-3 text-xs">
            {/* Dealer selector dropdown */}
            <div>
              <label className="block text-[9px] font-mono text-slate-500 uppercase mb-1 font-bold">
                Select Dealer Account
              </label>
              <select
                required
                value={selectedDealerId}
                onChange={(e) => setSelectedDealerId(e.target.value)}
                className="w-full px-3 py-2 text-xs rounded-xl bg-white border border-slate-200 text-slate-800 focus:outline-none focus:border-blue-600 transition"
              >
                <option value="">-- Choose Account --</option>
                {dealers.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} (₹{(d.outstanding / 100000).toFixed(1)}L due)
                  </option>
                ))}
              </select>
            </div>

            {/* Quick entry amount */}
            <div>
              <label className="block text-[9px] font-mono text-slate-500 uppercase mb-1 font-bold">
                Receipt Amount (₹)
              </label>
              <input
                required
                type="number"
                placeholder="e.g. 250000"
                value={customAmount}
                onChange={(e) => setCustomAmount(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-white border border-slate-205 font-mono text-xs text-slate-800 focus:outline-none focus:border-blue-600"
              />
            </div>

            {/* Transfer mode */}
            <div>
              <label className="block text-[9px] font-mono text-slate-500 uppercase mb-1 font-bold">
                Clearing Mode
              </label>
              <div className="grid grid-cols-4 gap-1 text-center text-[9px] font-mono font-semibold">
                {["RTGS", "Cheque", "UPI", "NEFT"].map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSelectedMode(m as any)}
                    className={`py-1.5 rounded-lg uppercase transition-colors border ${
                      selectedMode === m
                        ? "bg-blue-650 border-blue-600 text-white font-bold"
                        : "bg-white border-slate-200 text-slate-500 hover:text-slate-850"
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Clearance Settlement Status */}
            <div>
              <label className="block text-[9px] font-mono text-slate-500 uppercase mb-1 font-bold">
                Clearance Settlement Status
              </label>
              <div className="grid grid-cols-2 gap-2 text-center text-[10px]">
                <button
                  type="button"
                  onClick={() => setSimStatus("Cleared")}
                  className={`py-1.5 rounded-lg transition border ${
                    simStatus === "Cleared"
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200 font-bold"
                      : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Clear Immediately
                </button>
                <button
                  type="button"
                  onClick={() => setSimStatus("Pending")}
                  className={`py-1.5 rounded-lg transition border ${
                    simStatus === "Pending"
                      ? "bg-amber-50 text-amber-705 border-amber-200 font-bold"
                      : "bg-white border-slate-200 text-slate-500 hover:text-slate-800"
                  }`}
                >
                  Hold Clearance
                </button>
              </div>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-slate-150">
            <button
              type="button"
              onClick={() => setShowSimForm(false)}
              className="px-3 py-1 rounded text-slate-500 hover:text-slate-800 text-[10px] uppercase font-bold tracking-wider transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase tracking-wider transition-all flex items-center gap-1 shadow shadow-blue-100"
            >
              <Send className="h-3 w-3" />
              <span>Confirm Posting</span>
            </button>
          </div>
        </form>
      )}

      {/* Transaction Feed List */}
      <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
        {payments.map((p) => {
          const isCleared = p.status === "Cleared";

          return (
            <div
              key={p.id}
              className="flex items-center justify-between border-b border-slate-100 pb-2.5 last:border-b-0 last:pb-0"
            >
              <div>
                <p className="text-xs font-bold text-slate-800 truncate max-w-[150px] sm:max-w-[200px]">
                  {p.dealerName}
                </p>
                <div className="flex items-center gap-2 text-[9px] font-mono text-slate-400 uppercase tracking-wider mt-0.5 font-semibold">
                  <span>{p.mode}</span>
                  <span>•</span>
                  <span>Ref: {p.referenceNumber}</span>
                  <span>•</span>
                  <span>{new Date(p.timestamp).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })}</span>
                </div>
              </div>

              <div className="text-right space-y-1">
                <p className="text-xs font-mono font-bold text-emerald-600">
                  +₹{(p.amount / 100000).toFixed(1)}L
                </p>
                <span className={`inline-flex items-center gap-1 text-[9px] font-bold tracking-wider uppercase font-mono px-1.5 py-0.5 rounded leading-none border ${
                        isCleared 
                          ? "bg-emerald-50 text-emerald-700 border-emerald-150" 
                          : "bg-amber-50 text-amber-600 border-amber-150"
                      }`}>
                  {isCleared ? (
                    <CheckCircle className="h-2.5 w-2.5 text-emerald-600" />
                  ) : (
                    <Clock className="h-2.5 w-2.5 text-amber-500" />
                  )}
                  <span>{p.status}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
