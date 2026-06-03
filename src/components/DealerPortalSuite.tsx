import React, { useState } from "react";
import { 
  Star, 
  AlertOctagon,
  Plus
} from "lucide-react";
import { Dealer, Order, LedgerEntry, PaymentFeedItem } from "../types";
import { PRODUCTS } from "../data";
import AIInsightsAgent from "./AIInsightsAgent";
import SchemeCalculator from "./SchemeCalculator";

interface DealerPortalSuiteProps {
  dealer: Dealer;
  orders: Order[];
  payments: PaymentFeedItem[];
  ledger: LedgerEntry[];
  onSubmitDraftOrder: (qty: number, productId: string) => void;
  onApplyRebatePayment: (dealerId: string, finalSettlement: number) => void;
  collectionSummary: any;
}

export default function DealerPortalSuite({ 
  dealer, 
  orders, 
  payments, 
  ledger,
  onSubmitDraftOrder,
  onApplyRebatePayment,
  collectionSummary
}: DealerPortalSuiteProps) {
  
  const [activeTab, setActiveTab] = useState<"summary" | "orders" | "scheme" | "ai">("summary");

  // New Order Draft states
  const [draftProduct, setDraftProduct] = useState(PRODUCTS[0].id);
  const [draftQty, setDraftQty] = useState(100);
  const [orderNotification, setOrderNotification] = useState("");

  const selectedProduct = PRODUCTS.find(p => p.id === draftProduct) || PRODUCTS[0];

  const handleOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmitDraftOrder(draftQty, draftProduct);
    setOrderNotification(`Contract draft for ${draftQty} bags of ${selectedProduct.name} submitted successfully to regional factory logs!`);
    setDraftQty(100);
    setTimeout(() => setOrderNotification(""), 5000);
  };

  // Aggregates
  const totalBagsOrdered = orders.reduce((sum, o) => sum + o.quantity, 0);
  const earnedRewardsPoints = Math.round(totalBagsOrdered * 1.5);

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Welcoming Hero Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-205 flex flex-col xl:flex-row xl:items-center justify-between gap-4 shadow-sm select-none">
        <div className="space-y-1">
          <span className="px-2.5 py-0.5 rounded-lg bg-blue-50 border border-blue-150 text-blue-700 font-bold text-[9px] uppercase tracking-wider font-mono">My Account Hub</span>
          <h2 className="text-sm font-black text-slate-900 uppercase tracking-wide">Welcome Back, {dealer.owner}</h2>
          <p className="text-[11px] text-slate-500 font-medium">Logged into: <b>{dealer.name}</b> • Partner ID: D-{dealer.id} • {dealer.location}</p>
        </div>

        <div className="flex flex-wrap gap-2 p-1.5 bg-slate-100 border border-slate-201 rounded-xl whitespace-nowrap text-[11.5px] font-bold uppercase tracking-wider">
          <button
            type="button"
            onClick={() => setActiveTab("summary")}
            className={`px-4 py-2 rounded-lg transition ${activeTab === "summary" ? "bg-blue-600 text-white font-extrabold shadow-sm" : "text-slate-600 hover:bg-slate-200/50"}`}
          >
            Ledger Statement
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("orders")}
            className={`px-4 py-2 rounded-lg transition ${activeTab === "orders" ? "bg-blue-600 text-white font-extrabold shadow-sm" : "text-slate-600 hover:bg-slate-200/50"}`}
          >
            My Orders
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("scheme")}
            className={`px-4 py-2 rounded-lg transition ${activeTab === "scheme" ? "bg-blue-600 text-white font-extrabold shadow-sm" : "text-slate-600 hover:bg-slate-200/50"}`}
          >
            Slab Rates Calculator
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("ai")}
            className={`px-4 py-2 rounded-lg transition ${activeTab === "ai" ? "bg-blue-600 text-white font-extrabold shadow-sm" : "text-slate-600 hover:bg-slate-200/50"}`}
          >
            My Assistant Chatbot
          </button>
        </div>
      </div>

      {activeTab === "summary" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* PROFILE METRICS - LEFT COL (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Account ledger totals */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 select-none">Financial Limits & Accounting</h3>
              
              <div className="space-y-3 font-medium text-[11.5px]">
                <div className="flex justify-between">
                  <span className="text-slate-455">Authorised Credit Limit:</span>
                  <span className="font-mono text-slate-800 font-extrabold">₹{dealer.creditLimit.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center border-t border-dashed border-slate-100 pt-2">
                  <span className="text-slate-455">Current Outstanding Ledger:</span>
                  <span className="font-mono text-rose-600 font-black text-sm">₹{dealer.outstanding.toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-slate-100 pt-2">
                  <span className="text-slate-455">Available Credit Space:</span>
                  <span className="font-mono text-emerald-700 font-extrabold">₹{Math.max(0, dealer.creditLimit - dealer.outstanding).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between border-t border-dashed border-slate-100 pt-2 items-center">
                  <span className="text-slate-455">Cumulative Loyalty Points:</span>
                  <span className="font-mono text-blue-700 font-black flex items-center gap-1 bg-blue-50 border border-blue-100 px-2 py-0.5 rounded-lg text-[10px]">
                    <Star className="h-3 w-3 fill-blue-600 text-blue-605 shrink-0 animate-pulse" />
                    {earnedRewardsPoints.toLocaleString()} PTS
                  </span>
                </div>
              </div>

              {dealer.outstanding > dealer.creditLimit * 0.8 && (
                <div className="p-3 bg-rose-50 border border-rose-200 text-[10px] rounded-xl text-rose-700 leading-relaxed font-sans font-medium flex gap-2">
                  <AlertOctagon className="h-4.5 w-4.5 shrink-0 text-rose-600" />
                  <span>Available balance is low. Slabs might auto-freeze until payments are settled via RTGS or Bank draft.</span>
                </div>
              )}
            </div>

            {/* Quick Order drafting form */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
              <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2 select-none">Draft Dispatch Order Request</h3>
              {orderNotification && (
                <div className="p-3 bg-emerald-55 border border-emerald-200 text-emerald-800 rounded-xl text-[10px] font-bold leading-normal">
                  ✓ {orderNotification}
                </div>
              )}
              <form onSubmit={handleOrderSubmit} className="space-y-4 text-xs font-sans">
                <div>
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Product Formulation</label>
                  <select
                    value={draftProduct}
                    onChange={(e) => setDraftProduct(e.target.value)}
                    className="w-full p-3 bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
                    required
                  >
                    {PRODUCTS.map(p => (
                      <option key={p.id} value={p.id}>{p.name} (₹{p.DLP}/Unit)</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold font-sans">Required Quantity (Bags)</label>
                  <input
                    type="number"
                    min="10"
                    step="10"
                    value={draftQty}
                    onChange={(e) => setDraftQty(Number(e.target.value))}
                    className="w-full p-3 bg-slate-50 border border-slate-205 font-mono text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl shadow-sm shadow-blue-100 transition flex items-center justify-center gap-1 shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Procure Stock Booking</span>
                </button>
              </form>
            </div>

          </div>

          {/* LEDGER & TRANSACTION HISTORY - RIGHT COL (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            
            {/* Ledger statement table */}
            <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm select-none overflow-hidden">
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 mb-3">Audit Statement Trail</h3>
              
              <div className="overflow-x-auto text-xs">
                <table className="w-full text-left">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50 text-[9px] font-mono text-slate-455 uppercase tracking-wider">
                      <th className="p-3 font-bold">Date / Voucher</th>
                      <th className="p-3 font-bold">Voucher Description</th>
                      <th className="p-3 font-bold text-right">Debit (+)</th>
                      <th className="p-3 font-bold text-right">Credit (-)</th>
                      <th className="p-3 font-bold text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    {ledger.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="p-6 text-center text-slate-400 italic font-sans font-bold">No ledger transactions filed under this partner account.</td>
                      </tr>
                    ) : (
                      ledger.map(lg => (
                        <tr key={lg.id} className="hover:bg-slate-50/50 transition">
                          <td className="p-3 whitespace-nowrap">
                            <span className="block font-sans font-extrabold text-slate-900">{lg.date}</span>
                            <span className="text-[9.5px] text-slate-400 block uppercase font-mono font-bold leading-none mt-1">{lg.referenceNo}</span>
                          </td>
                          <td className="p-3 font-sans text-slate-700 font-medium">{lg.description}</td>
                          <td className="p-3 text-right text-rose-600 font-bold">
                            {lg.debit > 0 ? `₹${lg.debit.toLocaleString("en-IN")}` : "—"}
                          </td>
                          <td className="p-3 text-right text-emerald-700 font-bold">
                            {lg.credit > 0 ? `₹${lg.credit.toLocaleString("en-IN")}` : "—"}
                          </td>
                          <td className="p-3 text-right text-slate-950 font-black">
                            ₹{lg.balance.toLocaleString("en-IN")}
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
      )}

      {activeTab === "orders" && (
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm select-none overflow-hidden">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3 mb-3">Invoice & Stock Dispatch Ledger</h3>
          
          <div className="overflow-x-auto text-xs font-sans">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[9px] font-mono text-slate-455 uppercase tracking-wider">
                  <th className="p-3 font-bold">Invoice / Date</th>
                  <th className="p-3 font-bold">Material Formulation</th>
                  <th className="p-3 font-bold">Billing Quantity</th>
                  <th className="p-3 font-mono font-bold text-right">Net Price / Bag</th>
                  <th className="p-3 font-mono font-bold text-right">Invoice Value (GST Incl)</th>
                  <th className="p-3 font-bold text-center">Payment Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-semibold text-slate-705">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-6 text-center text-slate-400 italic font-bold">No active dispatch logs recorded on file.</td>
                  </tr>
                ) : (
                  orders.map(o => (
                    <tr key={o.id} className="hover:bg-slate-50/50 transition">
                      <td className="p-3 font-mono whitespace-nowrap">
                        <span className="block font-bold text-slate-900 font-sans">{o.invoiceNo}</span>
                        <span className="text-[9.5px] text-slate-400 block leading-none mt-1 font-bold">{o.date}</span>
                      </td>
                      <td className="p-3 font-extrabold text-slate-800">{o.product}</td>
                      <td className="p-3 font-mono text-slate-700">{o.quantity.toLocaleString()} bags ({o.sku})</td>
                      <td className="p-3 font-mono text-right text-blue-700 font-bold">₹{o.netRate?.toFixed(2)}</td>
                      <td className="p-3 font-mono text-right text-slate-950 font-black">₹{Math.round(o.totalAmount).toLocaleString("en-IN")}</td>
                      <td className="p-3 text-center whitespace-nowrap">
                        <span className={`px-2.5 py-0.5 rounded-lg text-[9.5px] font-mono font-black uppercase border ${
                          o.paymentStatus === "Paid" 
                            ? "bg-emerald-50 border-emerald-250 text-emerald-700" 
                            : "bg-amber-50 border-amber-200 text-amber-700"
                        }`}>
                          {o.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === "scheme" && (
        <SchemeCalculator dealers={[dealer]} products={PRODUCTS} orders={orders} onApplyRebatePayment={onApplyRebatePayment} />
      )}

      {activeTab === "ai" && (
        <AIInsightsAgent 
          dealers={[dealer]} 
          collectionSummary={collectionSummary} 
          userRole="Dealer" 
          activeDealerName={dealer.name} 
        />
      )}

    </div>
  );
}
