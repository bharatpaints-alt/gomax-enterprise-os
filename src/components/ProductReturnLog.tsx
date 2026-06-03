import React, { useState } from "react";
import { RefreshCw, Plus, CheckCircle, XCircle } from "lucide-react";
import { ReturnRequest, Dealer, Product } from "../types";

interface ProductReturnLogProps {
  returns: ReturnRequest[];
  dealers: Dealer[];
  products: Product[];
  onAddReturn: (ret: Omit<ReturnRequest, "id" | "approvalStatus" | "creditNoteStatus" | "returnDate">) => void;
  onApproveReturn: (id: string, approve: boolean) => void;
}

export default function ProductReturnLog({ returns, dealers, products, onAddReturn, onApproveReturn }: ProductReturnLogProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    dealerId: "",
    invoiceNo: "",
    productId: "",
    quantity: 10,
    reason: "Damaged during warehouse transit. Lid seal broken."
  });

  const [notification, setNotification] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dealerId || !formData.productId || !formData.invoiceNo) {
      alert("Please fill in Invoice No, select Dealer and Product.");
      return;
    }

    const d = dealers.find(dl => dl.id === formData.dealerId);
    const p = products.find(pr => pr.id === formData.productId);

    if (!d || !p) return;

    onAddReturn({
      dealerId: d.id,
      dealerName: d.name,
      invoiceNo: formData.invoiceNo,
      product: p.name,
      quantity: Number(formData.quantity),
      reason: formData.reason
    });

    setNotification("Return claim dispatched to regional auditor. Credit Note queued for calculation.");
    setShowForm(false);
    setFormData({
      dealerId: "",
      invoiceNo: "",
      productId: "",
      quantity: 10,
      reason: "Damaged during warehouse transit. Lid seal broken."
    });

    setTimeout(() => setNotification(""), 5000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Dashboard Heading */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 border border-slate-205 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-2 select-none">
            <RefreshCw className="h-4.5 w-4.5 text-blue-600 animate-spin" />
            Credit Returns Ledger & Transit Claims
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Record damaged cement bags, transit moisture infiltration claims, and verify corresponding Credit Note ledger adjustments.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowForm(!showForm)}
          className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition-all w-full sm:w-auto text-center shadow-sm shadow-blue-100"
        >
          <Plus className="h-4 w-4" />
          <span>Post Return Claim Voucher</span>
        </button>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-55 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl animate-pulse">
          ✓ {notification}
        </div>
      )}

      {/* 2. Log returns form */}
      {showForm && (
        <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-2xl mx-auto space-y-4 shadow-md">
          <h3 className="text-xs font-black text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-2 select-none">Log Goods Retractor Claim</h3>
          
          <form onSubmit={handleSubmit} className="space-y-4 text-xs font-sans">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Customer Dealer</label>
                <select
                  value={formData.dealerId}
                  onChange={(e) => setFormData({ ...formData, dealerId: e.target.value })}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-bold"
                  required
                >
                  <option value="">-- Choose Account --</option>
                  {dealers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Source Invoice #</label>
                <input
                  type="text"
                  placeholder="e.g. GMX-26-4402"
                  value={formData.invoiceNo}
                  onChange={(e) => setFormData({ ...formData, invoiceNo: e.target.value })}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-sans font-bold placeholder-slate-400"
                  required
                />
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Returned Product Formulation</label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-bold"
                  required
                >
                  <option value="">-- Choose Catalog --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Returned Qty (Bags/Units)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 font-mono text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-bold"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-400 mb-1.5 font-bold">Inspection damage clumping reason</label>
              <select
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                className="w-full p-3 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500 font-bold"
              >
                <option value="Moisture infiltration. Hardened bags found in transit batch.">Moisture clumping (Moisture-clumped)</option>
                <option value="Damaged during warehouse transit. Lid seal broken.">Damaged in warehouse / transit ruptures</option>
                <option value="SKU mismatch dispatched. Returning for correct series replacement.">Incorrect formulation SKU shipped</option>
                <option value="Client rejected stock due to shelf expiration over 6 months limit.">Shelf life expiration exceeded</option>
              </select>
            </div>

            <div className="flex justify-end gap-2 text-[10px] font-bold uppercase tracking-wider pt-3 border-t border-slate-100">
              <button
                type="button"
                className="px-4 py-2 border border-slate-200 rounded-xl text-slate-505 bg-slate-50 hover:bg-slate-100"
                onClick={() => setShowForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm"
              >
                Post Claim Voucher
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Claims Journal Grid Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm select-none">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-sans text-xs table-auto">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/75 text-[9px] font-mono text-slate-400 uppercase tracking-wider">
                <th className="p-4 font-bold">Date / Source Invoice</th>
                <th className="p-4 font-bold">Customer Dealer</th>
                <th className="p-4 font-bold">Product Formulation</th>
                <th className="p-4 font-bold">Quantity</th>
                <th className="p-4 font-bold">Audit Reason</th>
                <th className="p-4 font-bold text-center">Audit Status</th>
                <th className="p-4 font-bold text-center">Credit Note</th>
                <th className="p-4 font-bold text-right">Approval Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {returns.map((r) => {
                const isPending = r.approvalStatus === "Pending";
                const isApproved = r.approvalStatus === "Approved";
                const isIssued = r.creditNoteStatus === "Issued";

                return (
                  <tr key={r.id} className="hover:bg-slate-50/50 transition">
                    <td className="p-4 space-y-0.5 whitespace-nowrap">
                      <span className="font-mono font-bold block text-slate-800">{r.returnDate}</span>
                      <span className="text-[9px] text-slate-400 block uppercase font-bold">ID: {r.id}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-bold block text-slate-900 leading-normal">{r.dealerName}</span>
                      <span className="text-[9.5px] text-slate-455 block font-mono">Invoice: {r.invoiceNo}</span>
                    </td>
                    <td className="p-4 font-extrabold text-slate-800">{r.product}</td>
                    <td className="p-4 font-mono font-bold text-slate-700">{r.quantity} bags</td>
                    <td className="p-4 text-[11px] text-slate-500 leading-normal max-w-[170px] truncate" title={r.reason}>{r.reason}</td>
                    
                    <td className="p-4 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-black uppercase border ${
                        isApproved 
                          ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                          : "bg-amber-50 border-amber-200 text-amber-700"
                      }`}>
                        {r.approvalStatus}
                      </span>
                    </td>

                    <td className="p-4 text-center whitespace-nowrap">
                      <span className={`px-2 py-0.5 rounded-lg text-[9px] font-mono font-black uppercase border ${
                        isIssued 
                          ? "bg-blue-50 border-blue-250 text-blue-700" 
                          : "bg-slate-100 border-slate-205 text-slate-505"
                      }`}>
                        {r.creditNoteStatus}
                      </span>
                    </td>

                    <td className="p-4 text-right text-[10px] uppercase font-bold tracking-wider">
                      {isPending ? (
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => onApproveReturn(r.id, false)}
                            className="px-2.5 py-1.5 border border-rose-350 text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl flex items-center gap-1 shrink-0 font-bold transition"
                          >
                            <XCircle className="h-3.5 w-3.5 text-rose-600" />
                            <span>Reject</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onApproveReturn(r.id, true)}
                            className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl flex items-center gap-1 shrink-0 font-bold transition shadow-xs"
                          >
                            <CheckCircle className="h-3.5 w-3.5 text-white" />
                            <span>Approve</span>
                          </button>
                        </div>
                      ) : (
                        <span className="text-[10px] text-slate-400 italic lowercase block text-right">No further audits.</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
