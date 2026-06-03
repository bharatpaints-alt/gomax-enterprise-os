import React, { useState } from "react";
import { Search, Filter, Coins, CheckCircle, Clock, ShoppingCart, Plus, Sparkles } from "lucide-react";
import { Order, Product, Dealer } from "../types";

interface OrdersHistoryProps {
  orders: Order[];
  products: Product[];
  dealers: Dealer[];
  onAddOrder: (order: Omit<Order, "id" | "invoiceNo" | "date" | "totalAmount" | "gst" | "netRate">) => void;
}

export default function OrdersHistory({ orders, products, dealers, onAddOrder }: OrdersHistoryProps) {
  const [search, setSearch] = useState("");
  const [selectedProduct, setSelectedProduct] = useState("all");
  const [selectedDealer, setSelectedDealer] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");

  // State for creating a simulated order
  const [showAddForm, setShowAddForm] = useState(false);
  const [formData, setFormData] = useState({
    dealerId: "",
    productId: "",
    quantity: 100,
    discountPercent: 5,
    schemeBenefitPerBag: 10,
    paymentStatus: "Pending" as const
  });

  const [notification, setNotification] = useState("");

  const handleCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.dealerId || !formData.productId) {
      alert("Please select a valid Dealer and Product.");
      return;
    }

    const d = dealers.find(dl => dl.id === formData.dealerId);
    const p = products.find(pr => pr.id === formData.productId);

    if (!d || !p) return;

    onAddOrder({
      dealerId: d.id,
      dealerName: d.name,
      product: p.name,
      sku: p.SKU,
      quantity: Number(formData.quantity),
      dlp: p.DLP,
      discount: Number(formData.discountPercent),
      schemeBenefit: Number(formData.schemeBenefitPerBag),
      paymentStatus: formData.paymentStatus,
      location: d.location
    });

    setNotification(`Invoice order logged for ${d.name} successfully! Balance adjusted.`);
    setShowAddForm(false);
    setTimeout(() => setNotification(""), 4000);
  };

  const filteredOrders = orders.filter((o) => {
    const matchesSearch = o.dealerName.toLowerCase().includes(search.toLowerCase()) || 
                          o.invoiceNo.toLowerCase().includes(search.toLowerCase()) ||
                          o.product.toLowerCase().includes(search.toLowerCase());
    const matchesProduct = selectedProduct === "all" || o.product.includes(selectedProduct);
    const matchesDealer = selectedDealer === "all" || o.dealerId === selectedDealer;
    const matchesStatus = selectedStatus === "all" || o.paymentStatus === selectedStatus;
    
    return matchesSearch && matchesProduct && matchesDealer && matchesStatus;
  });

  const aggregateSales = filteredOrders.reduce((sum, item) => sum + item.totalAmount, 0);

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      {/* 1. Dashboard Heading */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-2">
            <ShoppingCart className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            GoMax Distribution Order Journal
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">Track real-time billing dispatches, cumulative slab discounts, and tax computations in real-time.</p>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto text-xs font-bold uppercase tracking-wider">
          <button
            onClick={() => setShowAddForm(!showAddForm)}
            className="w-full sm:w-auto px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-[10.5px] rounded-xl flex items-center justify-center gap-1.5 transition shadow-sm"
          >
            <Plus className="h-4 w-4" />
            <span>Post New Invoice Order</span>
          </button>
        </div>
      </div>

      {notification && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs font-bold flex items-center gap-2 animate-fade-in select-none">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-600" />
          <span>{notification}</span>
        </div>
      )}

      {/* 2. Order Submission Panel Toggle */}
      {showAddForm && (
        <div className="bg-white border border-slate-250 shadow-md rounded-2xl p-5 max-w-2xl mx-auto space-y-4">
          <h3 className="text-xs font-black uppercase tracking-wide border-b border-slate-100 pb-2 text-slate-900">
            Add Order Invoice Dispatch
          </h3>
          <form onSubmit={handleCreateOrderSubmit} className="space-y-4 text-xs text-slate-700 font-medium">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Dealer Dropdown */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Select Customer Dealer</label>
                <select
                  value={formData.dealerId}
                  onChange={(e) => setFormData({ ...formData, dealerId: e.target.value })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                  required
                >
                  <option value="">-- Choose Account --</option>
                  {dealers.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (₹{(d.outstanding/100000).toFixed(1)}L Outstanding)</option>
                  ))}
                </select>
              </div>

              {/* Product */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Select Catalog Item</label>
                <select
                  value={formData.productId}
                  onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                  required
                >
                  <option value="">-- Choose Catalog --</option>
                  {products.map(p => (
                    <option key={p.id} value={p.id}>{p.name} (DLP ₹{p.DLP})</option>
                  ))}
                </select>
              </div>

              {/* Quantity */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Quantity (Bags/Units)</label>
                <input
                  type="number"
                  min="1"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-mono font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                  required
                />
              </div>

              {/* Normal Base Discount % */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Standard Discount (%)</label>
                <input
                  type="number"
                  min="0"
                  max="50"
                  value={formData.discountPercent}
                  onChange={(e) => setFormData({ ...formData, discountPercent: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-mono font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                />
              </div>

              {/* Scheme benefits (₹ per bag) */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Cumulative Slab Reward (₹/Bag)</label>
                <input
                  type="number"
                  min="0"
                  value={formData.schemeBenefitPerBag}
                  onChange={(e) => setFormData({ ...formData, schemeBenefitPerBag: Number(e.target.value) })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-mono font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                />
              </div>

              {/* Payment status */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-widest text-slate-500 font-bold">Initial Cash Status</label>
                <select
                  value={formData.paymentStatus}
                  onChange={(e) => setFormData({ ...formData, paymentStatus: e.target.value as any })}
                  className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 font-bold text-slate-800 focus:outline-[#1e40af] focus:bg-white"
                >
                  <option value="Pending">Pending Clearance</option>
                  <option value="Paid">Cleared Fully</option>
                  <option value="Overdue">Overdue Tranche</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100 select-none">
              <button
                type="button"
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-wider text-slate-500 transition"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl transition shadow-sm"
              >
                Approve Invoice & Release Inventory
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Filters Toolbar */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-white p-4 border border-slate-200 rounded-2xl shadow-sm">
        {/* Search */}
        <div className="md:col-span-4 relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
          <input
            type="text"
            placeholder="Search by invoice, dealer or product brand..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 focus:outline-none focus:bg-white focus:border-blue-500"
          />
        </div>

        {/* Filter Dealer */}
        <div className="md:col-span-3 flex items-center gap-2">
          <Filter className="h-3.5 w-3.5 text-blue-600 shrink-0" />
          <select
            value={selectedDealer}
            onChange={(e) => setSelectedDealer(e.target.value)}
            className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none"
          >
            <option value="all">All Dealers</option>
            {dealers.map(d => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
        </div>

        {/* Filter Product Type */}
        <div className="md:col-span-3">
          <select
            value={selectedProduct}
            onChange={(e) => setSelectedProduct(e.target.value)}
            className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none"
          >
            <option value="all">All Product Sub-categories</option>
            <option value="Tile Adhesive">Tile Adhesive</option>
            <option value="Wall Putty">Wall Putty</option>
            <option value="Grout">Grout</option>
            <option value="Paints">Paints</option>
          </select>
        </div>

        {/* Filter status */}
        <div className="md:col-span-2">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full p-2.5 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none"
          >
            <option value="all">All Payment Statuses</option>
            <option value="Paid">Cleared (Paid)</option>
            <option value="Pending">Pending (Outstanding)</option>
            <option value="Overdue">Overdue</option>
          </select>
        </div>
      </div>

      {/* Summary metric */}
      <div className="flex justify-between items-center bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow-sm">
        <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-500">Value Sum of Journal Ledger (Dispatched):</span>
        <span className="text-xs font-black font-mono text-blue-705 bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">₹{aggregateSales.toLocaleString("en-IN")}</span>
      </div>

      {/* 4. Large Journal Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse table-auto text-xs font-medium">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50 font-mono text-[9px] text-slate-550 uppercase tracking-wider">
                <th className="p-4">Invoice / Date</th>
                <th className="p-4">Customer Dealer</th>
                <th className="p-4">Product Formulation</th>
                <th className="p-4">Quantity / SKU</th>
                <th className="p-4 font-mono text-right">Base DLP</th>
                <th className="p-4 font-mono text-right">Net billing rate / Unit</th>
                <th className="p-4 font-mono text-right">Grand Total (Incl GST)</th>
                <th className="p-4 text-center">Receipt status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px] text-slate-700">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 italic font-sans font-medium">
                    No GoMax order records found matching the query constraints.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((o) => {
                  const isPaid = o.paymentStatus === "Paid";
                  const isPending = o.paymentStatus === "Pending";
                  return (
                    <tr key={o.id} className="hover:bg-slate-50/50 transition duration-150">
                      <td className="p-4 space-y-0.5">
                        <span className="font-mono font-bold text-slate-900 block">{o.invoiceNo}</span>
                        <span className="text-[9px] text-slate-400 font-semibold block">{o.date}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-bold text-slate-900 block">{o.dealerName}</span>
                        <span className="text-[9px] text-slate-450 font-mono font-bold block uppercase tracking-wide">{o.location}</span>
                      </td>
                      <td className="p-4">
                        <span className="text-slate-800 block font-bold leading-normal">{o.product}</span>
                      </td>
                      <td className="p-4">
                        <span className="font-mono font-bold text-slate-800">{o.quantity} units</span>
                        <span className="text-[9px] text-slate-400 font-semibold block font-mono">{o.sku}</span>
                      </td>
                      <td className="p-4 font-mono text-right text-slate-650">
                        ₹{o.dlp}
                      </td>
                      <td className="p-4 font-mono text-right text-blue-750 font-bold">
                        ₹{o.netRate}
                        <span className="text-[8px] text-slate-400 font-semibold block font-sans">(-{o.discount}% disc / -₹{o.schemeBenefit} slab)</span>
                      </td>
                      <td className="p-4 font-mono text-right text-slate-900 font-bold">
                        ₹{Math.round(o.totalAmount).toLocaleString("en-IN")}
                      </td>
                      <td className="p-4 text-center">
                        <span className={`px-2.5 py-1 rounded-xl text-[9px] font-extrabold uppercase tracking-wider inline-flex items-center gap-1 leading-none ${
                          isPaid 
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-205" 
                            : isPending 
                              ? "bg-amber-50 text-amber-700 border border-amber-205 animate-pulse" 
                              : "bg-rose-50 text-rose-700 border border-rose-255"
                        }`}>
                          {isPaid ? <CheckCircle className="h-2.5 w-2.5 shrink-0" /> : <Clock className="h-2.5 w-2.5 shrink-0" />}
                          {o.paymentStatus}
                        </span>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
