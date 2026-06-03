import React, { useState } from "react";
import { 
  Gift, 
  Award, 
  Plus, 
  CheckCircle, 
  RotateCw,
  Smartphone
} from "lucide-react";
import { Dealer, Order } from "../types";

interface RewardsDashboardProps {
  dealer: Dealer;
  orders: Order[];
  onAddPayment?: (pay: any) => void;
  onNavigateView?: (view: string) => void;
}

interface Voucher {
  code: string;
  customerName: string;
  pointsValue: number;
  redeemedValue: number; // ₹ equivalent reimbursement
  status: "Active" | "Redeemed" | "Expired" | "Pending Reimbursement";
  createdDate: string;
  reimbursementRef?: string;
}

export default function RewardsDashboard({ 
  orders 
}: RewardsDashboardProps) {

  const [vouchers, setVouchers] = useState<Voucher[]>([
    { code: "GMX-REWARD-1002", customerName: "Rajesh Bora", pointsValue: 120, redeemedValue: 600, status: "Active", createdDate: "2026-05-15" },
    { code: "GMX-REWARD-0941", customerName: "Amit Singhal", pointsValue: 240, redeemedValue: 1200, status: "Redeemed", createdDate: "2026-04-20", reimbursementRef: "RMB-9921" },
    { code: "GMX-REWARD-0881", customerName: "Priyanka Dey", pointsValue: 180, redeemedValue: 900, status: "Pending Reimbursement", createdDate: "2026-05-02" },
    { code: "GMX-REWARD-0562", customerName: "Bipul Kalita", pointsValue: 50, redeemedValue: 250, status: "Expired", createdDate: "2025-12-10" }
  ]);

  // Form inputs
  const [newCustName, setNewCustName] = useState("");
  const [newPoints, setNewPoints] = useState(100);
  const [activeCodeTarget, setActiveCodeTarget] = useState<string | null>(null);
  
  // OTP redemption modal status
  const [otpSent, setOtpSent] = useState(false);
  const [otpInput, setOtpInput] = useState("");
  const [otpError, setOtpError] = useState("");
  const [otpSuccess, setOtpSuccess] = useState(false);

  // Reimbursement log history
  const [reimbursementClaims, setReimbursementClaims] = useState([
    { id: "RMB-9921", date: "2026-04-28", amount: 1200, voucherCode: "GMX-REWARD-0941", status: "Reimbursed to Ledger", memo: "RTGS-rebate code settled" },
    { id: "RMB-10122", date: "2026-05-03", amount: 900, voucherCode: "GMX-REWARD-0881", status: "Auditing Compliance", memo: "Paper copy voucher verified" }
  ]);

  const totalBagsOrdered = orders?.reduce((s, o) => s + o.quantity, 0) || 1200;
  const currentLoyaltyPoints = Math.round(totalBagsOrdered * 1.5) - vouchers.reduce((sum, v) => v.status === "Active" ? sum + v.pointsValue : sum, 0);

  const handleCreateVoucher = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCustName.trim()) return;

    if (newPoints > currentLoyaltyPoints) {
      alert(`Insufficient loyalty points! You only have ${currentLoyaltyPoints} points available.`);
      return;
    }

    const randId = Math.floor(1000 + Math.random() * 9000);
    const newCode = `GMX-REWARD-${randId}`;
    const cashEquivalent = newPoints * 5; // ₹5 per point

    const nextVoucher: Voucher = {
      code: newCode,
      customerName: newCustName,
      pointsValue: newPoints,
      redeemedValue: cashEquivalent,
      status: "Active",
      createdDate: new Date().toISOString().split("T")[0]
    };

    setVouchers([nextVoucher, ...vouchers]);
    setNewCustName("");
    setNewPoints(100);
  };

  const startRedeemProcess = (code: string) => {
    setActiveCodeTarget(code);
    setOtpSent(true);
    setOtpInput("");
    setOtpError("");
    setOtpSuccess(false);
  };

  const handleVerifyOTP = () => {
    if (otpInput === "1234" || otpInput === "5432") {
      setOtpSuccess(true);
      setOtpError("");
      
      // Update voucher state
      setVouchers(prev => prev.map(v => {
        if (v.code === activeCodeTarget) {
          return { ...v, status: "Redeemed" };
        }
        return v;
      }));

      // Auto issue reimbursement claim
      const activeV = vouchers.find(v => v.code === activeCodeTarget)!;
      const rClaimId = `RMB-${Math.floor(20000 + Math.random() * 80000)}`;
      const nextClaim = {
        id: rClaimId,
        date: new Date().toISOString().split("T")[0],
        amount: activeV.redeemedValue,
        voucherCode: activeV.code,
        status: "Checked & Processed",
        memo: "Dynamic API validation cleared"
      };

      setReimbursementClaims([nextClaim, ...reimbursementClaims]);

      setTimeout(() => {
        setOtpSent(false);
        setActiveCodeTarget(null);
      }, 2000);

    } else {
      setOtpError("Incorrect verification OTP! Try standard demo code '1234' or '5432'.");
    }
  };

  const triggerReimbursementClaim = (code: string, value: number) => {
    setVouchers(prev => prev.map(v => v.code === code ? { ...v, status: "Pending Reimbursement" } : v));
    
    const rClaimId = `RMB-${Math.floor(20000 + Math.random() * 80000)}`;
    const nextClaim = {
      id: rClaimId,
      date: new Date().toISOString().split("T")[0],
      amount: value,
      voucherCode: code,
      status: "Auditing Compliance",
      memo: "Dealer request ledger refund"
    };

    setReimbursementClaims([nextClaim, ...reimbursementClaims]);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans relative">
      
      {/* 1. Header with Loyalty Summary */}
      <div className="p-6 rounded-2xl bg-white border border-slate-205 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax Loyalty Vouchers & Rewards
          </span>
          <h2 className="text-sm font-black text-slate-905 mt-2 uppercase tracking-wide">Customer Loyalty & Claims Desk</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Generate point vouchers for registered sub-dealers, track security OTP verification redemptions, and file ledger reimbursements instantly.
          </p>
        </div>

        <div className="flex gap-2.5 bg-slate-50 p-4 border border-slate-201 rounded-xl text-right font-mono text-[11px]">
          <div>
            <span className="text-[8px] text-slate-400 block uppercase font-sans leading-none font-bold">Unclaimed loyalty points:</span>
            <span className="text-blue-700 font-black text-xs leading-normal">{currentLoyaltyPoints.toLocaleString()} PTS</span>
          </div>
          <div className="h-6 w-[1.5px] bg-slate-200" />
          <div>
            <span className="text-[8px] text-emerald-600 block uppercase font-sans leading-none font-bold">Claimed Reimbursement:</span>
            <span className="text-emerald-700 font-bold text-xs leading-normal font-mono">
              ₹{reimbursementClaims.reduce((acc, c) => c.status.includes("Reimbursed") ? acc + c.amount : acc, 0).toLocaleString()}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Top Cumulative Performance Grid */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-slate-705 font-mono select-none">
        
        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-[9px] text-slate-455 font-sans block leading-none pb-2 font-bold uppercase">Conversion Ratio:</span>
          <span className="text-sm font-black text-slate-900">1 POINT = ₹5 CASH</span>
          <span className="text-[9px] text-slate-450 font-sans block pt-1.5 border-t border-slate-100 mt-1.5">Standard contractor & mason rates</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-[9px] text-slate-455 font-sans block leading-none pb-2 font-bold uppercase">Active Claims:</span>
          <span className="text-sm font-extrabold text-blue-700">{vouchers.filter(v => v.status === "Active").length} coupon codes</span>
          <span className="text-[9px] text-slate-450 font-sans block pt-1.5 border-t border-slate-100 mt-1.5">Awaiting security OTP locks</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-[9px] text-slate-455 font-sans block leading-none pb-2 font-bold uppercase">Settled Claims:</span>
          <span className="text-sm font-extrabold text-emerald-700">{vouchers.filter(v => v.status === "Redeemed").length} vouchers</span>
          <span className="text-[9px] text-slate-455 font-sans block pt-1.5 border-t border-slate-100 mt-1.5 font-bold">Successfully posted to ledger</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <span className="text-[9px] text-slate-455 font-sans block leading-none pb-2 font-bold uppercase">Reimbursements:</span>
          <span className="text-sm font-black text-slate-900">₹{reimbursementClaims.reduce((acc, c) => acc + c.amount, 0).toLocaleString()}</span>
          <span className="text-[9px] text-slate-450 font-sans block pt-1.5 border-t border-slate-100 mt-1.5">Masons rewards ledger conversion</span>
        </div>

      </div>

      {/* 3. Forms & lists columns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left column: Voucher creation panel (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-xs font-black uppercase text-slate-900 flex items-center gap-1.5 font-sans select-none">
              <Gift className="h-4.5 w-4.5 text-blue-600 font-bold" />
              <span>Generate customer reward voucher</span>
            </h3>

            <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
              Allocate loyalty points to premium building contractors and painting teams to prompt unique SMS vouchers.
            </p>

            <form onSubmit={handleCreateVoucher} className="space-y-4 text-xs font-sans">
              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Builder / Contractor Name</label>
                <input
                  type="text"
                  placeholder="e.g. Ramesh Kalita (Master Mason)"
                  value={newCustName}
                  onChange={(e) => setNewCustName(e.target.value)}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition placeholder-slate-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Points allocation</label>
                <input
                  type="number"
                  min="10"
                  step="10"
                  value={newPoints}
                  onChange={(e) => setNewPoints(Number(e.target.value))}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                  required
                />
                <span className="text-[9.5px] text-slate-500 mt-1 block">Points convert to raw cash value of <b className="text-blue-700">₹{(newPoints * 5).toLocaleString("en-IN")}</b></span>
              </div>

              <button
                type="submit"
                disabled={currentLoyaltyPoints < 10}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl transition shadow-sm shadow-blue-100 flex items-center justify-center gap-1 shrink-0"
              >
                <Plus className="h-4 w-4 stroke-[2.5]" />
                <span>Issue Voucher Code</span>
              </button>
            </form>
          </div>

          {/* Reimbursement request tracking lists */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm select-none">
            <h3 className="text-xs font-black uppercase text-slate-900 flex items-center gap-1.5 font-sans">
              <RotateCw className="h-4.5 w-4.5 text-blue-600" />
              <span>Claim Audit Tracking</span>
            </h3>

            <div className="overflow-x-auto text-xs font-sans">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-100 text-[8.5px] font-mono text-slate-400 uppercase">
                    <th className="py-2">Claim ID</th>
                    <th className="py-2">Voucher Code</th>
                    <th className="py-2 text-right">Amount</th>
                    <th className="py-2 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {reimbursementClaims.map(c => (
                    <tr key={c.id}>
                      <td className="py-2.5 font-mono">
                        <span className="block font-bold text-slate-900">{c.id}</span>
                        <span className="text-[8.5px] text-slate-400 font-bold">{c.date}</span>
                      </td>
                      <td className="py-2.5 text-slate-700 font-mono text-[10px]">{c.voucherCode}</td>
                      <td className="py-2.5 text-right font-mono font-extrabold text-blue-700">₹{c.amount}</td>
                      <td className="py-2.5 text-center">
                        <span className={`px-1.5 py-0.5 rounded-lg text-[8px] font-bold uppercase tracking-wider ${
                          c.status.includes("Reimbursed") 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200" 
                            : "bg-amber-50 text-amber-700 border border-amber-200"
                        }`}>
                          {c.status}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Right column: Active vouchers logs list (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 mb-3 select-none">Voucher Registry Ledger</h3>
            
            <div className="overflow-x-auto text-xs">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-[9px] font-mono text-slate-455 uppercase tracking-wider">
                    <th className="p-2 font-bold">Voucher Code</th>
                    <th className="p-2 font-bold">Builder Name</th>
                    <th className="p-2 text-right font-bold">Points</th>
                    <th className="p-2 text-right font-bold">Cash Value</th>
                    <th className="p-2 text-center font-bold">Status</th>
                    <th className="p-2 text-right font-bold">Quick Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-[11px] font-semibold">
                  {vouchers.map(v => (
                    <tr key={v.code} className="hover:bg-slate-50/50 transition">
                      <td className="p-2.5 font-mono font-bold text-slate-900">{v.code}</td>
                      <td className="p-2.5 text-slate-700 font-sans font-medium">{v.customerName}</td>
                      <td className="p-2.5 text-right font-mono text-slate-455 font-bold">{v.pointsValue} Pts</td>
                      <td className="p-2.5 text-right font-mono text-slate-900 font-extrabold">₹{v.redeemedValue}</td>
                      <td className="p-2.5 text-center whitespace-nowrap">
                        <span className={`px-2 py-0.5 rounded-lg text-[8.5px] font-bold uppercase tracking-wider font-mono border ${
                          v.status === "Active" 
                            ? "bg-cyan-50 border-cyan-200 text-cyan-700" 
                            : v.status === "Redeemed"
                            ? "bg-emerald-50 border-emerald-200 text-emerald-700"
                            : v.status === "Pending Reimbursement"
                            ? "bg-amber-50 border-amber-250 text-amber-700"
                            : "bg-slate-100 border-slate-250 text-slate-500"
                        }`}>
                          {v.status === "Pending Reimbursement" ? "Pending" : v.status}
                        </span>
                      </td>
                      <td className="p-2.5 text-right whitespace-nowrap">
                        {v.status === "Active" && (
                          <button
                            type="button"
                            onClick={() => startRedeemProcess(v.code)}
                            className="px-2.5 py-1.5 bg-blue-650 hover:bg-blue-700 text-white font-extrabold font-sans text-[9px] uppercase rounded-xl shadow-xs transition"
                          >
                            Verify OTP
                          </button>
                        )}
                        {v.status === "Redeemed" && (
                          <button
                            type="button"
                            onClick={() => triggerReimbursementClaim(v.code, v.redeemedValue)}
                            className="px-2.5 py-1.5 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold font-sans text-[9px] uppercase rounded-xl transition"
                          >
                            Reimburse
                          </button>
                        )}
                        {v.status === "Pending Reimbursement" && (
                          <span className="text-[9.5px] text-slate-450 italic">Auditing Claim...</span>
                        )}
                        {v.status === "Expired" && (
                          <span className="text-[9px] text-slate-400 font-mono uppercase font-bold">Expired</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="text-[10px] text-slate-400 mt-4 leading-normal font-mono select-none">
              * Note: Enter standard testing validation key <b className="text-blue-700">1234</b> or <b className="text-blue-700">5432</b> to clear the verification security.
            </p>
          </div>
        </div>

      </div>

      {/* OTP verification dialog simulation overlay */}
      {otpSent && activeCodeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-xs">
          <div className="w-full max-w-sm p-6 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-2xl relative text-slate-800 font-sans">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-2 select-none">
              <h4 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5">
                <Smartphone className="h-4.5 w-4.5 text-blue-600" />
                <span>Security OTP Validation</span>
              </h4>
              <button 
                type="button"
                onClick={() => { setOtpSent(false); setActiveCodeTarget(null); }}
                className="text-slate-400 hover:text-slate-800 text-xs font-mono font-bold"
              >
                [X]
              </button>
            </div>

            <p className="text-slate-500 text-xs leading-relaxed font-semibold">
              Enter painters mobile OTP to authenticate target coupon code <b>{activeCodeTarget}</b>.
            </p>

            {otpSuccess ? (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-center text-emerald-800 text-xs space-y-1">
                <CheckCircle className="h-6 w-6 text-emerald-600 mx-auto animate-bounce" />
                <p className="font-extrabold uppercase tracking-tight">Voucher Settled!</p>
                <p className="text-[9.5px] text-slate-500">Auto credited to active merchant records.</p>
              </div>
            ) : (
              <div className="space-y-3 pt-1">
                <div>
                  <label className="block text-[8.5px] font-mono text-slate-400 uppercase tracking-wider mb-1.5 font-bold">Input 4-Digit Security OTP</label>
                  <input
                    type="password"
                    maxLength={4}
                    placeholder="Type '1234' for sandbox pass"
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value)}
                    className="w-full p-3 text-center text-md tracking-widest border border-slate-205 rounded-xl bg-slate-100 text-slate-800 font-mono font-extrabold focus:outline-none focus:border-blue-500 focus:bg-white transition"
                  />
                </div>

                {otpError && (
                  <p className="text-rose-600 text-[10px] leading-normal font-bold font-mono">{otpError}</p>
                )}

                <button
                  type="button"
                  onClick={handleVerifyOTP}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition shadow-sm shadow-blue-100"
                >
                  Verify Verification OTP
                </button>
              </div>
            )}

            <p className="text-[9px] text-slate-500 text-center font-mono">
              * DEMO VALIDATION PASSWORDS: 1234 OR 5432
            </p>

          </div>
        </div>
      )}

    </div>
  );
}
