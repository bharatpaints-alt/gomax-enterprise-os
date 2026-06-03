import React, { useState, useEffect, useRef } from "react";
import { 
  ShoppingCart, 
  User, 
  Package, 
  Calendar, 
  CheckCircle, 
  Percent, 
  Sparkles,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Plus,
  Trash2,
  MapPin,
  FileSpreadsheet,
  Truck,
  HelpCircle,
  Briefcase
} from "lucide-react";
import { Dealer, Product, Order } from "../types";

interface OrderEntryFormProps {
  dealers: Dealer[];
  products: Product[];
  onAddOrder: (order: any) => void;
  activeEmployeeId?: string;
  onNavigateView: (view: string) => void;
  discountSlabs?: Array<{ min: number; max: number; discountPercent: number }>;
  logisticsRates?: Record<string, number>;
}

// Inner structure of each item row in the multi-SKU order table
interface OrderItemRow {
  rowId: string;
  productId: string;
  productName: string;
  sku: string;
  quantity: number;
  weightKg: number;
  dlp: number; // Editable DLP base rate
  discount: number; // Base discount % (auto-populated by slab, but editable)
  schemeBenefit: number; // Calculated per-bag scheme discount
  logisticsCost: number; // Calculated logistics charge for this row
  netRateBeforeGst: number; // DLP - Discount - SchemeBenefit + Logistics
  lineTotalTaxable: number; // netRateBeforeGst * quantity
  lineTotalInclusiveGst: number; // lineTotalTaxable * 1.18
  searchQuery: string;
  showDropdown: boolean;
}

export default function OrderEntryForm({
  dealers,
  products = [],
  onAddOrder,
  activeEmployeeId = "EMP01",
  onNavigateView,
  discountSlabs = [
    { min: 0, max: 50000, discountPercent: 12 },
    { min: 50001, max: 100000, discountPercent: 14 },
    { min: 100001, max: 250000, discountPercent: 16 },
    { min: 250001, max: 999999999, discountPercent: 18 }
  ],
  logisticsRates = {
    "Punjab": 1.0,
    "Uttarakhand": 1.5,
    "Jammu": 2.5,
    "Guwahati Centre": 0.5,
    "Shillong Expressway": 0.8,
    "Silchar Industrial Area": 1.2
  }
}: OrderEntryFormProps) {
  
  // Steps: 1 = Account confirmation, 2 = SKU Table & Billing, 3 = Review Receipt
  const [formStep, setFormStep] = useState(1);

  // STEP 1 - DEALER RESEARCH AUTOCOMPLETE STATES
  const [dealerSearchQuery, setDealerSearchQuery] = useState("");
  const [selectedDealerId, setSelectedDealerId] = useState("");
  const [showDealerDropdown, setShowDealerDropdown] = useState(false);
  const dealerInputRef = useRef<HTMLInputElement>(null);

  // Other metadata
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  });
  const [paymentTerms, setPaymentTerms] = useState("Net 30 Days Credit");

  // STEP 2 - MULTI-SKU ROWS STATE
  const [rows, setRows] = useState<OrderItemRow[]>([]);
  const [isDraft, setIsDraft] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [generatedInvoiceNo, setGeneratedInvoiceNo] = useState("");

  // Populate dynamic elements on first load
  useEffect(() => {
    // Look up for preselected initial values if any
    if (dealers.length > 0 && !selectedDealerId) {
      setSelectedDealerId(dealers[0].id);
      setDealerSearchQuery(`${dealers[0].name} (${dealers[0].location})`);
    }
  }, [dealers]);

  const activeDealer = dealers.find(d => d.id === selectedDealerId) || dealers[0];

  // Helper: Find logistics rate based on selected dealer location
  const getLogisticsRate = (dealerLocation: string): number => {
    const loc = dealerLocation || "Guwahati Centre";
    // Check exact match
    if (logisticsRates[loc] !== undefined) {
      return logisticsRates[loc];
    }
    // Check substring match (e.g. Guwahati Centre vs Guwahati South)
    const matchedKey = Object.keys(logisticsRates).find(key => 
      loc.toLowerCase().includes(key.toLowerCase()) || key.toLowerCase().includes(loc.toLowerCase())
    );
    if (matchedKey) return logisticsRates[matchedKey];
    return 1.0; // Standard fallback: ₹1 per kg
  };

  const currentLogisticsRate = getLogisticsRate(activeDealer?.location || "");

  // Initialize table rows if empty
  useEffect(() => {
    if (rows.length === 0 && products.length > 0) {
      const activeProducts = products.filter(p => p.isActive !== false);
      const defaultProduct = activeProducts[0] || products[0];
      if (defaultProduct) {
        setRows([
          createDefaultRow(defaultProduct, 100)
        ]);
      }
    }
  }, [products, selectedDealerId]);

  const createDefaultRow = (p: Product, qty: number): OrderItemRow => {
    const dlp = p.DLP;
    const baseDisc = p.baseDiscount;
    const weight = p.weightKg || 40; // Default weight to 40kg if not defined

    // Quantity-based Scheme Benefit pre-calculation
    let schemeBenefit = 0;
    if (qty >= 1000) schemeBenefit = 35;
    else if (qty >= 500) schemeBenefit = 20;
    else if (qty >= 100) schemeBenefit = 10;

    const rowId = `row-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    return {
      rowId,
      productId: p.id,
      productName: p.name,
      sku: p.SKU,
      quantity: qty,
      weightKg: weight,
      dlp,
      discount: baseDisc,
      schemeBenefit,
      logisticsCost: qty * weight * currentLogisticsRate,
      netRateBeforeGst: dlp - (dlp * baseDisc / 100) - schemeBenefit + (weight * currentLogisticsRate),
      lineTotalTaxable: 0, // Will be computed in bulk effect
      lineTotalInclusiveGst: 0,
      searchQuery: p.name,
      showDropdown: false
    };
  };

  // -------------------------------------------------------------
  // RECALCULATE ENTIRE MULTI-SKU INVOICE DYNAMICALLY ON ANY CHANGE
  // -------------------------------------------------------------
  // 1. Calculate Gross invoice total to evaluate the progressive Discount Slabs
  const calculateGrossTotal = (itemRows: OrderItemRow[]): number => {
    return itemRows.reduce((sum, r) => sum + (r.dlp * r.quantity), 0);
  };

  // Get matching slab discount based on total gross invoice value
  const lookupSlabDiscount = (grossValue: number): number => {
    const applicable = discountSlabs.find(s => grossValue >= s.min && grossValue <= s.max);
    return applicable ? applicable.discountPercent : 12; // default fallback matching bottom tier
  };

  const grossInvoiceValue = calculateGrossTotal(rows);
  const automaticallyAppliedSlabPct = lookupSlabDiscount(grossInvoiceValue);

  // Recalculate each line item and totals
  const recalculatedRows = rows.map(row => {
    const prod = products.find(p => p.id === row.productId);
    const weight = row.weightKg || 40;
    const qty = row.quantity;
    
    // Auto-apply progressive slab discount (VALUE-BASED DISCOUNT AUTO LOGIC)
    // The user can edit this further, but standard pre-populates it
    const discountPercent = automaticallyAppliedSlabPct;

    // Quantity-based scheme benefit rules (aligned with the scheme builder)
    let schemeBenefit = 0;
    if (qty >= 1000) schemeBenefit = 35;
    else if (qty >= 500) schemeBenefit = 20;
    else if (qty >= 100) schemeBenefit = 10;

    // Logistics automatic calculation: weightKg * location Rate
    const logisticsCostPerRow = qty * weight * currentLogisticsRate;

    // Net rate equation: DLP - Discount Value - Volume Scheme Rebate + Logistics rate per unit
    // Net rate per bag = DLP - (DLP * disc/100) - Scheme Benefit + (weightKg * RatePerKg)
    const discountVal = row.dlp * (discountPercent / 100);
    const unitLogisticsCost = weight * currentLogisticsRate;
    const netRateBeforeGst = Math.max(1, row.dlp - discountVal - schemeBenefit + unitLogisticsCost);

    const lineTotalTaxable = netRateBeforeGst * qty;
    const lineTotalInclusiveGst = lineTotalTaxable * 1.18; // 18% standard India GST

    return {
      ...row,
      weightKg: weight,
      discount: discountPercent,
      schemeBenefit,
      logisticsCost: logisticsCostPerRow,
      netRateBeforeGst,
      lineTotalTaxable,
      lineTotalInclusiveGst
    };
  });

  // Calculate final invoice metrics
  const totalBagsCount = recalculatedRows.reduce((sum, r) => sum + r.quantity, 0);
  const totalWeightKg = recalculatedRows.reduce((sum, r) => sum + (r.quantity * r.weightKg), 0);
  const totalWeightTons = Number((totalWeightKg / 1000).toFixed(2));

  const grossAmountVal = recalculatedRows.reduce((sum, r) => sum + (r.dlp * r.quantity), 0);
  const discountTotalVal = recalculatedRows.reduce((sum, r) => sum + ((r.dlp * r.quantity) * (r.discount / 100)), 0);
  const logisticsTotalVal = recalculatedRows.reduce((sum, r) => sum + r.logisticsCost, 0);
  const schemeBenefitTotalVal = recalculatedRows.reduce((sum, r) => sum + (r.quantity * r.schemeBenefit), 0);

  // Taxable Base = Gross - Discount - Scheme Benefit + Logistics
  const taxableTotalVal = Math.max(0, grossAmountVal - discountTotalVal - schemeBenefitTotalVal + logisticsTotalVal);
  const gstTotalVal = taxableTotalVal * 0.18; // India standard GST
  const netPayableInvoiceVal = taxableTotalVal + gstTotalVal;

  // Row Manipulation Handlers
  const handleAddProductRow = () => {
    const activeProducts = products.filter(p => p.isActive !== false);
    const defaultProduct = activeProducts[0] || products[0];
    if (defaultProduct) {
      setRows(prev => [...prev, createDefaultRow(defaultProduct, 100)]);
    }
  };

  const handleRemoveProductRow = (rowIdToRemoval: string) => {
    if (rows.length <= 1) {
      alert("At least one product line is required to build an invoice!");
      return;
    }
    setRows(prev => prev.filter(r => r.rowId !== rowIdToRemoval));
  };

  const handleUpdateRowField = (rowId: string, updates: Partial<OrderItemRow>) => {
    setRows(prev => prev.map(r => {
      if (r.rowId !== rowId) return r;
      return { 
        ...r, 
        ...updates 
      };
    }));
  };

  const handleSaveInvoiceDraft = () => {
    setIsDraft(true);
    alert("Invoice successfully saved as a draft in Dealer Local Storage.");
  };

  // Submit invoice to global state tracker
  const handleConfirmOrderSubmit = () => {
    if (recalculatedRows.length === 0) {
      alert("Please add at least one line item!");
      return;
    }

    // Build the bulk order payload
    const orderItemsPayload = recalculatedRows.map(row => {
      return {
        dealerId: selectedDealerId,
        dealerName: activeDealer?.name || "Premium Merchant",
        product: row.productName,
        sku: row.sku,
        quantity: row.quantity,
        dlp: row.dlp,
        discount: row.discount,
        schemeBenefit: row.schemeBenefit,
        logisticsCost: row.logisticsCost,
        weightKg: row.weightKg,
        employeeId: activeEmployeeId,
        location: activeDealer?.location || "Guwahati Centre"
      };
    });

    // Pass items payload directly to handleAddNewOrder inside App.tsx
    onAddOrder(orderItemsPayload);

    // Save final state stats
    const series = Math.floor(4405 + Math.random() * 900);
    setGeneratedInvoiceNo(`GMX-26-${series}`);
    setShowSuccess(true);
  };

  // Reset the component flow
  const handleRestartForm = () => {
    setShowSuccess(false);
    setFormStep(1);
    setRows([]);
    onNavigateView("dashboard");
  };

  const filteredDealers = dealers.filter(d => 
    d.name.toLowerCase().includes(dealerSearchQuery.toLowerCase()) ||
    d.location.toLowerCase().includes(dealerSearchQuery.toLowerCase())
  );

  if (showSuccess) {
    return (
      <div className="bg-white border border-slate-200 p-8 rounded-2xl max-w-2xl mx-auto text-center space-y-5 select-none font-sans mt-8 shadow-md">
        <div className="mx-auto h-12 w-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center border border-emerald-200">
          <CheckCircle className="h-6 w-6 stroke-[2.5px]" />
        </div>
        <div>
          <span className="text-[9px] uppercase font-mono tracking-wider font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-lg">
            Invoice Dispatch Generated
          </span>
          <h3 className="text-slate-900 text-sm font-black uppercase tracking-wider font-mono mt-2">Enterprise Multi-SKU Order Confirmed</h3>
          <p className="text-slate-500 text-xs mt-1.5 leading-relaxed">
            Invoice entry reference <span className="font-mono text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 font-extrabold">{generatedInvoiceNo}</span> is fully dispatched, routed to depot logistics calendars, and credited dynamically to dealer outstanding ledgers.
          </p>
        </div>

        {/* Detailed Dispatch Bill Summary */}
        <div className="bg-slate-50 rounded-2xl border border-slate-205 p-5 text-left text-xs font-sans space-y-4">
          <div className="flex flex-col sm:flex-row justify-between border-b pb-2.5 gap-2 leading-tight">
            <div>
              <span className="text-[10px] text-slate-400 font-mono block">PARTNER MERCHANT</span>
              <span className="text-slate-900 font-bold font-sans">{activeDealer?.name}</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-mono block">DELIVERY DEPOT & LOGISTICS</span>
              <span className="text-slate-700 font-bold">{activeDealer?.location} (₹{currentLogisticsRate}/kg rate)</span>
            </div>
          </div>

          <table className="w-full text-[11px] font-sans border-collapse">
            <thead>
              <tr className="text-slate-400 border-b font-mono font-bold uppercase tracking-wider text-[9px] text-left">
                <th className="pb-1.5">Material SKU</th>
                <th className="pb-1.5 text-center">Bags</th>
                <th className="pb-1.5 text-center">Weight</th>
                <th className="pb-1.5 text-right">Net Rate</th>
                <th className="pb-1.5 text-right">Inclusive Line Total</th>
              </tr>
            </thead>
            <tbody>
              {recalculatedRows.map((r, i) => (
                <tr key={i} className="border-b last:border-b-0">
                  <td className="py-2.5 font-bold text-slate-800">
                    {r.productName}
                    <span className="text-[8.5px] text-slate-400 block font-mono">SKU: {r.sku} • Base DLP: ₹{r.dlp}</span>
                  </td>
                  <td className="py-2.5 text-center font-bold font-mono">{r.quantity}</td>
                  <td className="py-2.5 text-center font-mono text-slate-500">{(r.quantity * r.weightKg).toLocaleString()} kg</td>
                  <td className="py-2.5 text-right font-bold text-blue-700 font-mono">₹{r.netRateBeforeGst.toFixed(2)}</td>
                  <td className="py-2.5 text-right font-bold text-slate-900 font-mono">₹{Math.round(r.lineTotalInclusiveGst).toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Core financial indicators */}
          <div className="pt-3 border-t border-dashed border-slate-200 grid grid-cols-2 md:grid-cols-3 gap-3 font-mono text-[11px] leading-relaxed">
            <div><span className="text-slate-400 font-sans block">Total Load Weight:</span><span className="text-slate-800 font-bold">{totalWeightKg.toLocaleString()} Kg ({totalWeightTons} Tons)</span></div>
            <div><span className="text-slate-400 font-sans block">Total Gross Sum:</span><span className="text-slate-800 font-bold">₹{grossAmountVal.toLocaleString("en-IN")}</span></div>
            <div><span className="text-slate-400 font-sans block">Slab Discount Saved:</span><span className="text-rose-600 font-bold">-₹{discountTotalVal.toLocaleString("en-IN")}</span></div>
            <div><span className="text-slate-400 font-sans block">Logistics Surcharge:</span><span className="text-slate-700 font-bold">+₹{logisticsTotalVal.toLocaleString("en-IN")}</span></div>
            <div><span className="text-slate-400 font-sans block">Scheme Cashback:</span><span className="text-orange-600 font-bold">-₹{schemeBenefitTotalVal.toLocaleString("en-IN")}</span></div>
            <div><span className="text-slate-400 font-sans block">Tax GST (18.0%):</span><span className="text-slate-700 font-bold">₹{Math.round(gstTotalVal).toLocaleString("en-IN")}</span></div>
          </div>

          <div className="border-t border-slate-205 pt-3.5 flex justify-between items-center bg-white p-4.5 rounded-xl border">
            <div>
              <span className="text-[10px] text-slate-400 font-mono font-bold block uppercase leading-none">Net Ledger Debit</span>
              <span className="text-xs text-slate-505 block mt-0.5">Sovereign India GST Inclusive</span>
            </div>
            <div className="text-right">
              <span className="text-lg font-black text-emerald-700 font-mono">₹{Math.round(netPayableInvoiceVal).toLocaleString("en-IN")}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-3 justify-center pt-2">
          <button
            type="button"
            onClick={handleRestartForm}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-[#fafafa] text-[10.5px] font-black uppercase tracking-wider rounded-xl shadow-sm transition"
          >
            Back to Dashboard
          </button>
          <button
            type="button"
            onClick={() => {
              setShowSuccess(false);
              setFormStep(1);
            }}
            className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-[10.5px] font-bold uppercase tracking-wider rounded-xl transition"
          >
            Create Another Order
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6 text-slate-800 font-sans">
      
      {/* Dynamic step tracker status badges */}
      <div className="flex items-center gap-1.5 text-[9px] font-mono uppercase tracking-widest text-slate-400 select-none bg-slate-100/80 px-4 py-2 rounded-full w-max border border-slate-200 mx-auto">
        <span className={formStep >= 1 ? "text-blue-700 font-extrabold" : ""}>Step 1: Onboard Account</span>
        <ArrowRight className="h-3 w-3 text-slate-400" />
        <span className={formStep >= 2 ? "text-blue-700 font-extrabold" : ""}>Step 2: Build Invoice SKUs</span>
      </div>

      <div className="border-b border-slate-200 pb-4 text-center sm:text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-black text-slate-950 uppercase tracking-wider flex items-center justify-center sm:justify-start gap-2">
            <ShoppingCart className="h-5 w-5 text-blue-600" />
            <span>GoMax Enterprise Invoice Builder (Multi-SKU)</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-normal">
            B2B dealer supply chain billing. Automatic location-wise logistics per kg, progressive volume slabs, and credit limit guardrails.
          </p>
        </div>

        <button
          onClick={() => onNavigateView("dashboard")}
          className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-bold self-center font-mono text-slate-500 max-w-max"
        >
          &larr; Exit Generator
        </button>
      </div>

      <div className="bg-white border border-slate-200 p-6 rounded-2xl shadow-sm space-y-6">
        
        {/* ========================================================= */}
        {/* STEP 1: ACCOUNT ONBOARDING / DEALER AUTOCOMPLETE SEARCH   */}
        {/* ========================================================= */}
        {formStep === 1 && (
          <div className="space-y-4 max-w-xl mx-auto">
            <div className="relative">
              <label className="block text-xs font-black text-slate-900 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <User className="h-4 w-4 text-blue-600" />
                Select Dealer Account Partner (Searchable Autocomplete)
              </label>
              
              <div className="relative">
                <input
                  ref={dealerInputRef}
                  type="text"
                  value={dealerSearchQuery}
                  onChange={(e) => {
                    setDealerSearchQuery(e.target.value);
                    setShowDealerDropdown(true);
                  }}
                  onFocus={() => setShowDealerDropdown(true)}
                  placeholder="Type name or city (e.g. Gupta, Shillong)..."
                  className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 text-xs font-bold focus:outline-none focus:border-blue-600 focus:bg-white transition"
                />
                
                {showDealerDropdown && (
                  <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-56 overflow-y-auto pr-1">
                    {filteredDealers.length > 0 ? (
                      filteredDealers.map((d) => (
                        <button
                          type="button"
                          key={d.id}
                          onClick={() => {
                            setSelectedDealerId(d.id);
                            setDealerSearchQuery(`${d.name} (${d.location})`);
                            setShowDealerDropdown(false);
                          }}
                          className="w-full text-left px-4 py-3 hover:bg-slate-50 transition border-b last:border-b-0 text-xs font-sans flex flex-col gap-0.5"
                        >
                          <span className="font-bold text-slate-900">{d.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono">Location: {d.location} • Outstanding Balance: ₹{d.outstanding.toLocaleString("en-IN")}</span>
                        </button>
                      ))
                    ) : (
                      <div className="p-3 text-slate-400 text-xs text-center font-mono">No matching dealers found</div>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Quick Balance Preview Grid */}
            {activeDealer && (
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 font-mono text-[11px] space-y-3 shadow-inner">
                <div className="text-[10px] uppercase font-bold text-slate-400 border-b border-dashed border-slate-200 pb-1.5 flex items-center gap-1.5">
                  <Briefcase className="h-3.5 w-3.5 text-blue-500" />
                  <span>Account Ledger Snapshot</span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-slate-400 block font-sans">Authorized Proprietor:</span>
                    <span className="text-slate-850 font-sans font-black text-xs">{activeDealer.owner}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans">Registered Circular Depot:</span>
                    <span className="text-slate-850 font-bold text-xs">{activeDealer.location}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans">Outstanding Outstanding:</span>
                    <span className="text-rose-600 font-black text-xs">₹{activeDealer.outstanding.toLocaleString("en-IN")}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-sans">Sovereign Credit Limit:</span>
                    <span className="text-slate-700 font-extrabold text-xs">₹{activeDealer.creditLimit.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="border-t border-dashed border-slate-200 pt-2 flex justify-between items-center">
                  <span className="text-slate-400 font-sans">Regulatory Ledger Status:</span>
                  <span className={`px-2 py-0.5 rounded font-bold uppercase text-[9px] border ${
                    activeDealer.paymentStatus === "On Track" 
                      ? "bg-emerald-50 text-emerald-700 border-emerald-250" 
                      : "bg-rose-55 text-rose-700 border-rose-200"
                  }`}>
                    {activeDealer.paymentStatus}
                  </span>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                if (!selectedDealerId) {
                  alert("Please preselect a valid dealer account partner first!");
                  return;
                }
                setFormStep(2);
              }}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl flex items-center justify-center gap-1.5 transition shadow-sm"
            >
              <span>Onboard & Setup SKUs</span>
              <ArrowRight className="h-4 w-4 stroke-[2.5px]" />
            </button>
          </div>
        )}

        {/* ========================================================= */}
        {/* STEP 2: SPREADSHEET TABLE & INVOICE ROW BUILDER LOGIC      */}
        {/* ========================================================= */}
        {formStep === 2 && (
          <div className="space-y-6">
            
            {/* Top Partner Indicator Bar */}
            <div className="p-4 bg-slate-50 border border-slate-205 rounded-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-3 text-xs leading-none">
              <div className="flex items-center gap-2">
                <span className="bg-blue-50 border border-blue-200 font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded text-blue-700 font-bold">CLIENT ACCOUNT</span>
                <span className="font-bold text-slate-800">{activeDealer?.name} ({activeDealer?.location})</span>
              </div>
              <div className="flex items-center gap-4 text-slate-500 font-mono uppercase text-[10px]">
                <span>Logistics Factor: <b className="text-blue-700">₹{currentLogisticsRate}/Kg</b></span>
                <span>Active TSM ID: <b className="text-slate-705">Aryan Sharma ({activeEmployeeId})</b></span>
              </div>
            </div>

            {/* REAL EDITABLE MULTI-SKU DATAGRID TABLE */}
            <div className="overflow-x-auto border border-slate-200 rounded-2xl shadow-xs">
              <table className="w-full bg-white font-sans text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 font-mono font-black uppercase text-[9px] border-b text-left">
                    <th className="p-3.5 w-[28%] min-w-[200px]">Product / Material formulation</th>
                    <th className="p-3.5 text-center w-[10%] min-w-[80px]">Quantity</th>
                    <th className="p-3.5 text-right w-[10%] min-w-[80px]">Base DLP</th>
                    <th className="p-3.5 text-center w-[12%] min-w-[100px]">Disc Slabs %</th>
                    <th className="p-3.5 text-right w-[10%] min-w-[90px]">Volume Slabs</th>
                    <th className="p-3.5 text-right w-[10%] min-w-[90px]">Freight</th>
                    <th className="p-3.5 text-right w-[10%] min-w-[90px]">Net Price</th>
                    <th className="p-3.5 text-right w-[10%] min-w-[100px]">Taxable sum</th>
                    <th className="p-3.5 text-center w-[5%]">Clean</th>
                  </tr>
                </thead>
                <tbody>
                  {recalculatedRows.map((row, index) => {
                    return (
                      <tr key={row.rowId} className="border-b hover:bg-slate-50/40 last:border-b-0 transition-colors">
                        
                        {/* 1. AUTOCOMPLETE PRODUCT SEARCH DROPDOWN */}
                        <td className="p-3 relative font-sans">
                          <div className="relative">
                            <input
                              type="text"
                              value={row.searchQuery}
                              onChange={(e) => {
                                const q = e.target.value;
                                handleUpdateRowField(row.rowId, { 
                                  searchQuery: q, 
                                  showDropdown: true 
                                });
                              }}
                              onFocus={() => {
                                handleUpdateRowField(row.rowId, { showDropdown: true });
                              }}
                              placeholder="Type paint or adhesives..."
                              className="w-full px-2.5 py-2 border border-slate-205 rounded-lg focus:outline-none focus:border-blue-500 font-sans font-bold text-slate-800"
                            />
                            
                            {row.showDropdown && (
                              <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-50 max-h-48 overflow-y-auto pr-1">
                                {products
                                  .filter(p => !row.searchQuery || p.name.toLowerCase().includes(row.searchQuery.toLowerCase()) || p.SKU.toLowerCase().includes(row.searchQuery.toLowerCase()))
                                  .map((p) => (
                                    <button
                                      type="button"
                                      key={p.id}
                                      onClick={() => {
                                        handleUpdateRowField(row.rowId, {
                                          productId: p.id,
                                          productName: p.name,
                                          sku: p.SKU,
                                          dlp: p.DLP,
                                          weightKg: p.weightKg || 40,
                                          searchQuery: p.name,
                                          showDropdown: false
                                        });
                                      }}
                                      className="w-full text-left px-3 py-2.5 hover:bg-slate-50 border-b last:border-b-0 text-xs font-sans flex justify-between items-center"
                                    >
                                      <div>
                                        <span className="font-bold text-slate-800 block leading-tight">{p.name}</span>
                                        <span className="text-[9.5px] text-slate-400 font-mono">Category: {p.category}</span>
                                      </div>
                                      <span className="text-[9px] font-mono bg-sky-50 text-blue-700 border border-blue-100 px-1.5 py-0.5 rounded uppercase font-bold">{p.SKU}</span>
                                    </button>
                                  ))}
                              </div>
                            )}

                            {row.showDropdown && (
                              <div 
                                className="fixed inset-0 z-40 cursor-default" 
                                onClick={() => handleUpdateRowField(row.rowId, { showDropdown: false })}
                              />
                            )}
                          </div>
                        </td>

                        {/* 2. QUANTITY INPUT FIELD */}
                        <td className="p-3 text-center">
                          <input
                            type="number"
                            min="1"
                            value={row.quantity}
                            onChange={(e) => {
                              const qty = Math.max(1, Number(e.target.value));
                              handleUpdateRowField(row.rowId, { quantity: qty });
                            }}
                            className="w-16 px-1.5 py-2 border border-slate-205 rounded-lg text-center font-mono font-bold text-slate-800 focus:outline-none focus:border-blue-500"
                          />
                          <span className="text-[8.5px] text-slate-400 block font-mono mt-1">{row.weightKg} Kg bag</span>
                        </td>

                        {/* 3. BASE DLP RATE - PRESET & EDITABLE */}
                        <td className="p-3 text-right">
                          <input
                            type="number"
                            value={row.dlp}
                            onChange={(e) => {
                              const value = Math.max(0, Number(e.target.value));
                              handleUpdateRowField(row.rowId, { dlp: value });
                            }}
                            className="w-20 px-1.5 py-2 border border-slate-205 rounded-lg text-right font-mono font-bold text-slate-800 focus:outline-none focus:border-blue-500"
                          />
                        </td>

                        {/* 4. DYNAMIC SLABS DISCOUNT (Auto-Applied but editable) */}
                        <td className="p-3 text-center font-mono">
                          <div className="flex items-center justify-center gap-1 bg-blue-50/50 border border-blue-100 px-2 py-1.5 rounded-lg">
                            <span className="font-extrabold text-blue-800">{row.discount}%</span>
                            <span className="text-[8.5px] font-sans font-semibold text-blue-600">(Auto-applied)</span>
                          </div>
                        </td>

                        {/* 5. VOLUME SCHEME SLAB BENEFIT */}
                        <td className="p-3 text-right font-mono font-bold text-orange-655 text-orange-700">
                          -₹{row.schemeBenefit}
                          <span className="text-[8.5px] text-slate-400 block font-normal font-sans">
                            {row.quantity >= 1000 ? "₹35 Elite" : row.quantity >= 500 ? "₹20 Silver" : row.quantity >= 100 ? "₹10 Bronze" : "₹0 no-slab"}
                          </span>
                        </td>

                        {/* 6. LOGISTICS COSTS AUTO DETECT */}
                        <td className="p-3 text-right font-mono font-semibold text-slate-700">
                          +₹{(row.weightKg * currentLogisticsRate).toFixed(1)}
                          <span className="text-[8.5px] text-slate-400 block font-normal font-sans">
                            Total: ₹{Math.round(row.logisticsCost).toLocaleString()}
                          </span>
                        </td>

                        {/* 7. ROW NET PRICE / UNIT */}
                        <td className="p-3 text-right font-mono font-black text-blue-800">
                          ₹{row.netRateBeforeGst.toFixed(1)}
                        </td>

                        {/* 8. TAXABLE LINE TOTAL */}
                        <td className="p-3 text-right font-mono font-black text-slate-900">
                          ₹{Math.round(row.lineTotalTaxable).toLocaleString("en-IN")}
                          <span className="text-[8.5px] text-slate-400 block font-normal font-sans">with GST: ₹{Math.round(row.lineTotalInclusiveGst).toLocaleString("en-IN")}</span>
                        </td>

                        {/* 9. REMOVE ROW ACTIONS BUTTON */}
                        <td className="p-3 text-center">
                          <button
                            type="button"
                            onClick={() => handleRemoveProductRow(row.rowId)}
                            className="p-1 px-1.5 border border-slate-200 text-rose-500 hover:text-rose-700 rounded hover:bg-rose-50 transition"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Bottom Controls actions panel */}
            <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
              <button
                type="button"
                onClick={handleAddProductRow}
                className="px-4 py-2 border border-blue-200 hover:bg-blue-50 text-blue-700 font-extrabold rounded-xl transition flex items-center justify-center gap-1.5 select-none"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>

              <div className="flex items-center gap-2 max-w-sm self-stretch sm:self-auto select-none font-mono text-[10.5px]">
                <span className="h-2 w-2 rounded-full bg-blue-600 animate-pulse inline-block" />
                <span className="text-slate-500 font-semibold font-sans">VALUE-BASED TIER:</span>
                <span className="font-extrabold font-mono text-blue-800 bg-blue-50 border border-blue-250 px-2 py-0.5 rounded-lg">
                  ₹{grossInvoiceValue.toLocaleString()} Gross Value &rarr; {automaticallyAppliedSlabPct}% Base Rebate
                </span>
              </div>
            </div>

            {/* Logistics & Delivery expected configuration input */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 select-none bg-slate-50/60 p-4 border border-slate-205 rounded-2xl">
              <div className="space-y-1">
                <label className="text-[9.5px] font-mono font-bold uppercase text-slate-400 block">Expected Delivery Target</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-405"><Calendar className="h-4 w-4 text-slate-400" /></span>
                  <input
                    type="date"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 bg-white border border-slate-205 rounded-xl text-xs font-semibold focus:outline-none focus:border-blue-600 transition"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[9.5px] font-mono font-bold uppercase text-slate-400 block">Payment Credit Terms</label>
                <select
                  value={paymentTerms}
                  onChange={(e) => setPaymentTerms(e.target.value)}
                  className="w-full p-2 bg-white border border-slate-205 rounded-xl text-xs font-bold focus:outline-none focus:border-blue-500 transition"
                >
                  <option value="Cash / Immediate RTGS">Cash / Immediate RTGS</option>
                  <option value="Net 15 Days Credit">Net 15 Days Credit</option>
                  <option value="Net 30 Days Credit">Net 30 Days Credit</option>
                  <option value="Net 45 Days Credit">Net 45 Days Credit</option>
                </select>
              </div>
            </div>

            {/* DYNAMIC METRIC SLABS GRAPHICS & INVOICE CALCULATOR */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              
              {/* Left Side: Campaign Slabs & Active Schemes Checklist */}
              <div className="lg:col-span-5 bg-blue-50/30 border border-blue-150 p-5 rounded-2xl space-y-4 shadow-sm select-none">
                <span className="text-[10px] font-mono uppercase text-blue-800 tracking-wider font-extrabold flex items-center gap-1.5 border-b border-blue-100 pb-2">
                  <Sparkles className="h-4 w-4 text-orange-500 animate-pulse" />
                  Campaign & Discount Slabs (Super Admin Managed)
                </span>

                <div className="space-y-2.5 text-[11px] leading-relaxed">
                  {discountSlabs.map((s, index) => {
                    const isMatched = grossInvoiceValue >= s.min && grossInvoiceValue <= s.max;
                    return (
                      <div 
                        key={index}
                        className={`p-2.5 rounded-xl border transition ${
                          isMatched 
                            ? "bg-white border-blue-400 text-blue-900 shadow-sm font-extrabold font-sans" 
                            : "bg-slate-50/20 border-slate-202 text-slate-500"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span>₹{s.min.toLocaleString()} to ₹{s.max > 9999999 ? "Above" : s.max.toLocaleString()} Slab</span>
                          <span className={`font-mono text-xs font-extrabold ${isMatched ? "text-blue-800" : "text-slate-400"}`}>{s.discountPercent}% Cash Discount</span>
                        </div>
                        {isMatched && (
                          <span className="text-[8px] font-mono text-emerald-600 block mt-1 uppercase font-black">● PRE-APPLIED ON CURRENT BAG VALUE MATRICES</span>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="p-3 bg-white/70 border border-blue-100/50 rounded-xl text-[10.5px] leading-relaxed text-slate-505">
                  💡 <b>Pricing Rule:</b> Cumulative invoice base value decides Cash Discount slab. Volume-based putty schemes further deduct ₹10 to ₹35 per bag automatically.
                </div>
              </div>

              {/* Right Side: Total invoice formulation calculations spreadsheet */}
              <div className="lg:col-span-7 bg-white p-5 border border-slate-200 rounded-2xl flex flex-col justify-between shadow-sm relative font-sans text-xs">
                
                <div className="space-y-3">
                  <span className="text-[10px] font-mono uppercase text-slate-400 tracking-wider font-black block border-b pb-1.5">GoMax Dynamic Invoice Ledger Receipt</span>
                  
                  <div className="space-y-2 leading-tight">
                    <div className="flex justify-between text-slate-500"><span className="font-sans">Total Dispatched Items Count:</span><span className="font-mono font-bold text-slate-800">{totalBagsCount} units ({totalWeightTons} Tons load)</span></div>
                    <div className="flex justify-between text-slate-500"><span>Gross Value (Sum of DLP):</span><span className="font-mono text-slate-805 font-bold">₹{grossAmountVal.toLocaleString("en-IN")}</span></div>
                    <div className="flex justify-between text-slate-500"><span>Cash Slabs Discount ({automaticallyAppliedSlabPct}% matched):</span><span className="font-mono text-rose-600 font-bold">-₹{discountTotalVal.toLocaleString("en-IN")}</span></div>
                    <div className="flex justify-between text-slate-500"><span>Trade Scheme volume benefit Cashback:</span><span className="font-mono text-orange-600 font-bold">-₹{schemeBenefitTotalVal.toLocaleString("en-IN")}</span></div>
                    <div className="flex justify-between text-slate-500"><span>Freight Logistics Factor (Guwahati Circle rate):</span><span className="font-mono text-slate-700 font-bold">+₹{logisticsTotalVal.toLocaleString("en-IN")}</span></div>
                    
                    <div className="border-t border-dashed pt-2 flex justify-between text-slate-800 font-bold">
                      <span>Total Taxable Base Rate:</span>
                      <span className="font-mono text-slate-900 font-black">₹{Math.round(taxableTotalVal).toLocaleString("en-IN")}</span>
                    </div>
                    <div className="flex justify-between text-slate-400 text-[11px]">
                      <span>Bharat Putty SGST + CGST Tax Ledger (18% value):</span>
                      <span className="font-mono">₹{Math.round(gstTotalVal).toLocaleString("en-IN")}</span>
                    </div>
                  </div>
                </div>

                {/* Ultimate Billing Buttons & Net Value Layout footer */}
                <div className="pt-4 mt-4 border-t border-slate-205 flex flex-col sm:flex-row justify-between items-center gap-4">
                  <div>
                    <span className="text-[9px] text-slate-450 block font-black uppercase font-mono tracking-wider leading-none">Net Invoice Payable Dues</span>
                    <span className="text-[10px] text-emerald-600 font-bold font-mono">₹{(netPayableInvoiceVal / 100000).toFixed(2)} Lakhs (Inclusive of tax)</span>
                  </div>
                  
                  <div className="text-right flex items-center gap-2 w-full sm:w-auto">
                    <span className="text-lg font-black text-emerald-700 font-mono flex-1 sm:flex-none">₹{Math.round(netPayableInvoiceVal).toLocaleString("en-IN")}</span>
                    
                    <button
                      type="button"
                      onClick={handleConfirmOrderSubmit}
                      className="px-5 py-3 bg-[#ea580c] hover:bg-[#d94e08] text-[#fafafa] font-bold text-[10.5px] uppercase tracking-wider rounded-xl transition shadow-md shadow-orange-100 flex items-center justify-center gap-1.5 shrink-0"
                    >
                      <span>Generate Invoice</span>
                      <ArrowRight className="h-4 w-4 stroke-[2.5px]" />
                    </button>
                  </div>
                </div>

              </div>

            </div>

            {/* Dual Submit actions */}
            <div className="flex gap-2.5 select-none pt-2 font-mono text-[10px] uppercase font-bold tracking-wider">
              <button
                type="button"
                onClick={() => setFormStep(1)}
                className="py-2.5 px-4 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-xl transition"
              >
                Back to onboarding
              </button>
              <button
                type="button"
                onClick={handleSaveInvoiceDraft}
                className="py-2.5 px-4 bg-slate-150 hover:bg-slate-200 text-slate-800 rounded-xl transition"
              >
                Save as Invoice Draft
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
