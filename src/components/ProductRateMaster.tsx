import React, { useState } from "react";
import { 
  Package, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  XCircle, 
  DollarSign, 
  Settings, 
  Percent, 
  AlertCircle,
  Truck,
  MapPin,
  ClipboardList
} from "lucide-react";
import { Product } from "../types";

interface ProductRateMasterProps {
  products: Product[];
  onUpdateProducts: (updated: Product[]) => void;
}

export default function ProductRateMaster({ products, onUpdateProducts }: ProductRateMasterProps) {
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  // Form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState<"Tile Adhesive" | "Paints" | "Wall Putty" | "Grout">("Tile Adhesive");
  const [sku, setSku] = useState("");
  const [dlp, setDlp] = useState(500);
  const [baseDiscount, setBaseDiscount] = useState(5);
  const [couponCost, setCouponCost] = useState(5);
  const [freightAdjustment, setFreightAdjustment] = useState(15);
  const [locationAdjustment, setLocationAdjustment] = useState(10);
  const [gstPercent, setGstPercent] = useState(18);
  const [isActive, setIsActive] = useState(true);

  const [notification, setNotification] = useState("");

  const resetForm = () => {
    setName("");
    setCategory("Tile Adhesive");
    setSku("");
    setDlp(500);
    setBaseDiscount(5);
    setCouponCost(5);
    setFreightAdjustment(15);
    setLocationAdjustment(10);
    setGstPercent(18);
    setIsActive(true);
    setEditingProductId(null);
  };

  const handleEdit = (product: Product) => {
    setEditingProductId(product.id);
    setShowAddForm(false);
    setName(product.name);
    setCategory(product.category);
    setSku(product.SKU);
    setDlp(product.DLP);
    setBaseDiscount(product.baseDiscount);
    setCouponCost(product.couponCost ?? 5);
    setFreightAdjustment(product.freightAdjustment ?? 15);
    setLocationAdjustment(product.locationAdjustment ?? 10);
    setGstPercent(product.gstPercent ?? 18);
    setIsActive(product.isActive !== false);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this product template?")) {
      const updated = products.filter(p => p.id !== id);
      onUpdateProducts(updated);
      triggerNotification("Product deleted successfully.");
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku) {
      alert("Please complete product name and SKU packaging descriptions.");
      return;
    }

    if (editingProductId) {
      // Edit existing
      const updated = products.map((p) => {
        if (p.id !== editingProductId) return p;
        return {
          ...p,
          name,
          category,
          SKU: sku,
          DLP: Number(dlp),
          baseDiscount: Number(baseDiscount),
          couponCost: Number(couponCost),
          freightAdjustment: Number(freightAdjustment),
          locationAdjustment: Number(locationAdjustment),
          gstPercent: Number(gstPercent),
          isActive
        };
      });
      onUpdateProducts(updated);
      triggerNotification(`Successfully updated rates for ${name}`);
    } else {
      // Create new
      const newProduct: Product = {
        id: `P-${Date.now().toString().substring(10)}`,
        name,
        category,
        SKU: sku,
        DLP: Number(dlp),
        baseDiscount: Number(baseDiscount),
        couponCost: Number(couponCost),
        freightAdjustment: Number(freightAdjustment),
        locationAdjustment: Number(locationAdjustment),
        gstPercent: Number(gstPercent),
        isActive: true
      };
      onUpdateProducts([...products, newProduct]);
      triggerNotification(`Registered new SKU: ${name}`);
    }
    resetForm();
    setShowAddForm(false);
  };

  const triggerNotification = (text: string) => {
    setNotification(text);
    setTimeout(() => setNotification(""), 4000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* System Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-5">
        <div>
          <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider flex items-center gap-2">
            <Settings className="h-5 w-5 text-blue-600 animate-spin-slow" />
            Base Rate & Margin Master Setup
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal font-medium">
            Super Admin configuration to adjust Dealer List Price (DLP), standard taxations, logistic variables, and core trade margins.
          </p>
        </div>
        
        {!showAddForm && !editingProductId && (
          <button
            type="button"
            onClick={() => {
              resetForm();
              setShowAddForm(true);
            }}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl flex items-center gap-1 transition shadow-sm shadow-blue-100"
          >
            <Plus className="h-4 w-4 stroke-[3px]" />
            Add New SKU
          </button>
        )}
      </div>

      {notification && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-mono flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{notification}</span>
        </div>
      )}

      {/* Editor & Add segment */}
      {(showAddForm || editingProductId) && (
        <form onSubmit={handleSubmit} className="bg-white border border-slate-200 p-6 rounded-2xl space-y-5 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-blue-700 flex items-center gap-1.5">
              <ClipboardList className="h-4.5 w-4.5" />
              {editingProductId ? "Configure Rate Template Parameters" : "Onboard New Material SKU Template"}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              className="text-slate-400 hover:text-slate-700 text-xs uppercase font-mono font-bold tracking-tighter"
            >
              Cancel
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs font-sans">
            
            <div className="md:col-span-2">
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Product Formulation Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. GoMax Diamond Platinum (Type-3) TS-02"
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Packaging Description (SKU)</label>
              <input
                type="text"
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g. 20 Kg Bag or 20 Ltr Pail"
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono text-center focus:outline-none focus:border-blue-600 focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Product Category Group</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as any)}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-850 focus:outline-none focus:border-blue-600 focus:bg-white transition"
              >
                <option value="Tile Adhesive">Tile Adhesive</option>
                <option value="Paints">Paints</option>
                <option value="Wall Putty">Wall Putty</option>
                <option value="Grout">Grout</option>
              </select>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Dealer List Price (DLP - ₹)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-semibold">₹</span>
                <input
                  type="number"
                  value={dlp}
                  onChange={(e) => setDlp(Math.max(1, Number(e.target.value)))}
                  className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Standard Discount (%)</label>
              <div className="relative">
                <span className="absolute right-3 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-semibold">%</span>
                <input
                  type="number"
                  value={baseDiscount}
                  onChange={(e) => setBaseDiscount(Math.max(0, Number(e.target.value)))}
                  className="w-full pr-7 pl-3 py-2 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Coupons Incentive (₹/Unit)</label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 font-mono text-slate-400 font-semibold">₹</span>
                <input
                  type="number"
                  value={couponCost}
                  onChange={(e) => setCouponCost(Math.max(0, Number(e.target.value)))}
                  className="w-full pl-7 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">GST Standard (%)</label>
              <select
                value={gstPercent}
                onChange={(e) => setGstPercent(Number(e.target.value))}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono text-center focus:outline-none focus:border-blue-600 focus:bg-white transition"
              >
                <option value={5}>5% Low Group</option>
                <option value={12}>12% Grout/Binder</option>
                <option value={18}>18% Putty/Adhesive</option>
                <option value={28}>28% Paints Supreme</option>
              </select>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 flex items-center gap-1 font-bold">
                <Truck className="h-3 w-3 text-blue-600" />
                Freight Rate Limit (₹/Unit)
              </label>
              <input
                type="number"
                value={freightAdjustment}
                onChange={(e) => setFreightAdjustment(Math.max(0, Number(e.target.value)))}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 flex items-center gap-1 font-bold">
                <MapPin className="h-3 w-3 text-blue-600" />
                Location Adjustment (₹/Unit)
              </label>
              <input
                type="number"
                value={locationAdjustment}
                onChange={(e) => setLocationAdjustment(Math.max(0, Number(e.target.value)))}
                className="w-full p-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono focus:outline-none focus:border-blue-600 focus:bg-white transition"
                required
              />
            </div>

            <div>
              <label className="block text-[9.5px] font-mono text-slate-500 uppercase mb-1 font-bold">Availability Status</label>
              <div className="flex items-center gap-4 mt-2">
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-750">
                  <input
                    type="radio"
                    checked={isActive}
                    onChange={() => setIsActive(true)}
                    className="accent-blue-600"
                  />
                  <span>Active</span>
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer text-xs font-semibold text-slate-750">
                  <input
                    type="radio"
                    checked={!isActive}
                    onChange={() => setIsActive(false)}
                    className="accent-blue-600"
                  />
                  <span>Inactive</span>
                </label>
              </div>
            </div>

          </div>

          <div className="flex gap-3 justify-end pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 text-[10px] border border-slate-200 text-slate-500 hover:text-slate-800 uppercase font-bold tracking-wider rounded-xl hover:bg-slate-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10px] uppercase tracking-wider rounded-xl shadow-sm transition"
            >
              {editingProductId ? "Save Changes" : "Create Master Entry"}
            </button>
          </div>
        </form>
      )}

      {/* Grid listing */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 select-none bg-slate-50/50">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
            Active Material Catalog Ledger ({products.length} SKUs defined)
          </span>
          <span className="text-[10px] text-slate-500 font-medium">Calculations dynamically refer to values specified here.</span>
        </div>

        <div className="overflow-x-auto text-xs font-sans">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-[9px] font-mono text-slate-400 uppercase tracking-widest bg-slate-50/30">
                <th className="p-4 font-bold">SKU / Formulation</th>
                <th className="p-4 font-bold">Category</th>
                <th className="p-4 text-right font-bold">Base DLP (₹)</th>
                <th className="p-4 text-center font-bold">Std Discount</th>
                <th className="p-4 text-center font-bold">GST Tax %</th>
                <th className="p-4 text-right font-bold">Coupon Back</th>
                <th className="p-4 text-right font-bold">Freight Exp</th>
                <th className="p-4 text-right font-bold">Loc Adjust</th>
                <th className="p-4 text-center font-bold">System Status</th>
                <th className="p-4 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150 font-mono text-slate-700">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400 italic font-sans">No products defined in rate master.</td>
                </tr>
              ) : (
                products.map((p) => {
                  const itemActive = p.isActive !== false;
                  return (
                    <tr key={p.id} className={`${itemActive ? "" : "opacity-40"} hover:bg-slate-50/40 transition`}>
                      <td className="p-4 font-sans">
                        <span className="block font-sans font-extrabold text-slate-900 text-[12px]">{p.name}</span>
                        <span className="text-[10px] text-slate-400 block uppercase font-mono mt-0.5">{p.SKU} • {p.id}</span>
                      </td>
                      <td className="p-4 font-sans text-[11px] text-slate-650 font-medium">{p.category}</td>
                      <td className="p-4 text-right font-bold text-slate-900">₹{p.DLP.toLocaleString("en-IN")}</td>
                      <td className="p-4 text-center text-blue-700 font-bold">{p.baseDiscount}%</td>
                      <td className="p-4 text-center font-medium">{p.gstPercent ?? 18}%</td>
                      <td className="p-4 text-right text-emerald-600 font-bold">-₹{p.couponCost ?? 5}</td>
                      <td className="p-4 text-right text-slate-600 font-medium">+₹{p.freightAdjustment ?? 15}</td>
                      <td className="p-4 text-right text-slate-600 font-medium">+₹{p.locationAdjustment ?? 10}</td>
                      <td className="p-4 text-center font-sans">
                        <span className={`inline-flex items-center gap-1 font-sans text-[9px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider ${
                          itemActive ? "bg-emerald-50 text-emerald-700 border border-emerald-150" : "bg-rose-50 text-rose-700 border border-rose-150"
                        }`}>
                          {itemActive ? (
                            <>
                              <CheckCircle className="h-2.5 w-2.5 text-emerald-650" />
                              Active
                            </>
                          ) : (
                            <>
                              <XCircle className="h-2.5 w-2.5 text-rose-600" />
                              Inactive
                            </>
                          )}
                        </span>
                      </td>
                      <td className="p-4 text-right font-sans">
                        <div className="flex gap-2 justify-end">
                          <button
                            type="button"
                            onClick={() => handleEdit(p)}
                            className="p-1 px-2 border border-slate-200 hover:border-blue-300 hover:text-blue-600 text-slate-500 rounded-lg flex items-center gap-0.5 text-[9.5px] font-bold uppercase transition hover:bg-blue-50"
                          >
                            <Edit className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDelete(p.id)}
                            className="p-1 border border-slate-200 hover:border-rose-300 text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-lg transition"
                            title="Delete Item"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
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
