import React, { useState, useEffect } from "react";
import { 
  Calculator, 
  CheckCircle, 
  Plus, 
  Trash2, 
  Search, 
  ChevronDown, 
  Award, 
  Sparkles, 
  Truck, 
  MapPin, 
  Receipt,
  FileText,
  Percent,
  Calendar,
  Layers,
  HelpCircle,
  TrendingUp
} from "lucide-react";
import { Dealer, Product, Order } from "../types";

interface SchemeCalculatorProps {
  dealers: Dealer[];
  products: Product[];
  orders: Order[];
  onApplyRebatePayment: (dealerId: string, finalSettlement: number) => void;
  discountSlabs?: { min: number; max: number; discountPercent: number | null }[] | any[];
  logisticsRates?: Record<string, number>;
}

interface InvoiceRow {
  rowId: string;
  selectedProduct: Product | null;
  searchQuery: string;
  showDropdown: boolean;
  qty: number;
}

export default function SchemeCalculator({
  dealers,
  products,
  orders,
  onApplyRebatePayment,
  discountSlabs = [
    { min: 0, max: 50000, discountPercent: 12 },
    { min: 50001, max: 100000, discountPercent: 14 },
    { min: 100001, max: 250000, discountPercent: 16 },
    { min: 250001, max: 999999999, discountPercent: 18 }
  ],
  logisticsRates = {
    "Punjab": 1,
    "Uttarakhand": 1.5,
    "Jammu": 2.5,
    "Guwahati Centre": 0.5,
    "Shillong Expressway": 0.8,
    "Silchar Industrial Area": 1.2
  }
}: SchemeCalculatorProps) {
  
  // 1. Selector states
  const [selectedDealerId, setSelectedDealerId] = useState("");
  const [dealerSearchQuery, setDealerSearchQuery] = useState("");
  const [showDealerDropdown, setShowDealerDropdown] = useState(false);

  // 2. Multi-SKU Rows
  const [rows, setRows] = useState<InvoiceRow[]>([]);
  const [postedSuccess, setPostedSuccess] = useState(false);
  const [postedDetails, setPostedDetails] = useState<any>(null);

  // Set initial dealer and single row
  useEffect(() => {
    if (dealers.length > 0 && !selectedDealerId) {
      setSelectedDealerId(dealers[0].id);
      setDealerSearchQuery(`${dealers[0].name} (${dealers[0].location})`);
    }
    if (rows.length === 0 && products.length > 0) {
      const firstActive = products.find(p => p.isActive !== false) || products[0];
      setRows([
        {
          rowId: `row-${Date.now()}`,
          selectedProduct: firstActive,
          searchQuery: firstActive.name,
          showDropdown: false,
          qty: 120
        }
      ]);
    }
  }, [dealers, products]);

  const activeDealer = dealers.find(d => d.id === selectedDealerId) || dealers[0];

  // Filter dealers list for searchable input
  const filteredDealers = dealers.filter(d => 
    d.name.toLowerCase().includes(dealerSearchQuery.toLowerCase()) || 
    d.id.toLowerCase().includes(dealerSearchQuery.toLowerCase()) ||
    d.location.toLowerCase().includes(dealerSearchQuery.toLowerCase())
  );

  // Logistics: read location rate per kg
  const locName = activeDealer?.location || "Guwahati Centre";
  const locationRate = logisticsRates[locName] || logisticsRates["Guwahati Centre"] || 1.0;

  // Add Product Row
  const handleAddProductRow = () => {
    const firstActive = products.find(p => p.isActive !== false) || products[0];
    setRows([
      ...rows,
      {
        rowId: `row-${Date.now()}-${Math.random().toString(36).substring(2, 5)}`,
        selectedProduct: firstActive,
        searchQuery: firstActive ? firstActive.name : "",
        showDropdown: false,
        qty: 100
      }
    ]);
  };

  // Remove Row
  const handleRemoveRow = (rowId: string) => {
    if (rows.length <= 1) {
      alert("At least one product row is required!");
      return;
    }
    setRows(rows.filter(r => r.rowId !== rowId));
  };

  // Update line Quantity
  const handleQtyChange = (rowId: string, value: number) => {
    setRows(rows.map(r => r.rowId === rowId ? { ...r, qty: Math.max(1, value) } : r));
  };

  // Update search query inside a line
  const handleRowSearchChange = (rowId: string, query: string) => {
    setRows(rows.map(r => r.rowId === rowId ? { ...r, searchQuery: query, showDropdown: true } : r));
  };

  // Select Product row dropdown
  const handleSelectProduct = (rowId: string, prod: Product) => {
    setRows(rows.map(r => r.rowId === rowId ? { 
      ...r, 
      selectedProduct: prod, 
      searchQuery: prod.name,
      showDropdown: false 
    } : r));
  };

  // Total invoice pre-gst calculations across all rows
  let totalBags = 0;
  let totalWeightKg = 0;
  let rawDlpTotal = 0;

  const calculatedRows = rows.map(r => {
    const p = r.selectedProduct;
    if (!p) return { ...r, dlp: 0, weight: 0, lineDlpTotal: 0, qty: r.qty };

    const dlp = p.DLP;
    const qty = r.qty;
    const weightPerBag = p.weightKg ?? 20;

    totalBags += qty;
    totalWeightKg += qty * weightPerBag;
    rawDlpTotal += dlp * qty;

    return {
      ...r,
      dlp,
      weight: qty * weightPerBag,
      lineDlpTotal: dlp * qty
    };
  });

  // Dynamic Discount Lookup based on cumulative DLP Bill Value
  const matchedSlab = discountSlabs.find(slab => 
    rawDlpTotal >= slab.min && (slab.max === null || slab.max === undefined || rawDlpTotal <= slab.max)
  ) || discountSlabs[0] || { discountPercent: 12 };

  const billDiscountPercent = matchedSlab.discountPercent;

  // Now calculate full items line-by-line using the dynamic bill discount & location logistics per kg
  let logisticsSum = 0;
  let schemeRevenueDeductions = 0;
  let grossDiscountDeductions = 0;
  let calculatedLineTotalsSum = 0;

  const rowsWithDetails = calculatedRows.map(r => {
    if (!r.selectedProduct) return { ...r, logisticCharge: 0, schemeBenefit: 0, netRate: 0, lineTotal: 0 };
    
    const p = r.selectedProduct;
    const qty = r.qty;
    const dlp = r.dlp;

    // 1. Discount Value line amount
    const lineDiscountVal = dlp * (billDiscountPercent / 100);
    grossDiscountDeductions += lineDiscountVal * qty;

    // 2. Scheme Benefit cashback (Sovereign Quantity slab based on line quantity or dealer historical bags)
    let schemeBenefitPerBag = 0;
    if (qty >= 500) {
      schemeBenefitPerBag = 35;
    } else if (qty >= 250) {
      schemeBenefitPerBag = 20;
    } else if (qty >= 100) {
      schemeBenefitPerBag = 10;
    } else {
      schemeBenefitPerBag = 0;
    }
    const lineSchemeDeduction = schemeBenefitPerBag * qty;
    schemeRevenueDeductions += lineSchemeDeduction;

    // 3. Logistic charge = Weight per bag * Location rate per kg * line quantity
    const weightPerBag = p.weightKg ?? 20;
    const lineLogisticCharge = weightPerBag * locationRate * qty;
    logisticsSum += lineLogisticCharge;

    // 4. Net Rate = DLP - Bill Discount (per bag) - Scheme benefit (per bag) + Logistic Charge (per bag)
    const logisticChargePerBag = weightPerBag * locationRate;
    const netRate = Math.max(1, dlp - lineDiscountVal - schemeBenefitPerBag + logisticChargePerBag);

    const lineTotal = netRate * qty;
    calculatedLineTotalsSum += lineTotal;

    return {
      ...r,
      weightPerBag,
      lineDiscountVal: Math.round(lineDiscountVal),
      schemeBenefit: schemeBenefitPerBag,
      logisticCharge: lineLogisticCharge,
      netRate: Math.round(netRate),
      lineTotal: Math.round(lineTotal)
    };
  });

  // GST Calculation
  const totalGst = calculatedLineTotalsSum * 0.18;
  const grandInvoiceTotal = calculatedLineTotalsSum + totalGst;

  // Dynamic Scheme achieved progress mapping (Item 5)
  // Calculate selected dealer's historical order bags + current builder bags to show dynamic progress
  const dealerPastBags = orders.filter(o => o.dealerId === selectedDealerId).reduce((sum, o) => sum + o.quantity, 0);
  const totalBagsProjected = dealerPastBags + totalBags;

  let currentSovereignSlab = "Bronze Starter";
  let nextSovereignSlab = "Silver Premium";
  let gapBags = 250 - totalBagsProjected;
  let progressPct = Math.round((totalBagsProjected / 250) * 100);

  if (totalBagsProjected >= 1000) {
    currentSovereignSlab = "Diamond Platinum Sovereign";
    nextSovereignSlab = "Highest Tier Cleared";
    gapBags = 0;
    progressPct = 100;
  } else if (totalBagsProjected >= 500) {
    currentSovereignSlab = "Six-Monthly Gold Elite";
    nextSovereignSlab = "Yearly Diamond Sovereign (1000 bags)";
    gapBags = 1000 - totalBagsProjected;
    progressPct = Math.min(100, Math.round((totalBagsProjected / 1000) * 100));
  } else if (totalBagsProjected >= 250) {
    currentSovereignSlab = "Quarterly Silver Premium";
    nextSovereignSlab = "Six-Monthly Gold Elite (500 bags)";
    gapBags = 500 - totalBagsProjected;
    progressPct = Math.min(100, Math.round((totalBagsProjected / 500) * 100));
  } else if (totalBagsProjected >= 100) {
    currentSovereignSlab = "Monthly Bronze Starter";
    nextSovereignSlab = "Quarterly Silver Premium (250 bags)";
    gapBags = 250 - totalBagsProjected;
    progressPct = Math.min(100, Math.round((totalBagsProjected / 250) * 100));
  } else {
    currentSovereignSlab = "Retail Base Class";
    nextSovereignSlab = "Monthly Bronze Starter (100 bags)";
    gapBags = 100 - totalBagsProjected;
    progressPct = Math.min(100, Math.round((totalBagsProjected / 100) * 100));
  }

  const handlePostInvoice = () => {
    if (!activeDealer) return;
    if (rows.length === 0 || rows.some(r => !r.selectedProduct)) {
      alert("Please ensure all rows contain a valid product selection!");
      return;
    }

    onApplyRebatePayment(activeDealer.id, grandInvoiceTotal);
    
    const randomTicket = `GMX-INV-${Math.floor(Math.random() * 89999) + 10000}`;
    setPostedDetails({
      ticketNo: randomTicket,
      dealer: activeDealer.name,
      bags: totalBags,
      weight: totalWeightKg,
      discount: billDiscountPercent,
      logistics: logisticsSum,
      total: grandInvoiceTotal
    });
    setPostedSuccess(true);
    
    // Automatically reset builder table after brief timeout
    setTimeout(() => {
      setPostedSuccess(false);
    }, 5000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans max-w-6xl mx-auto">
      
      {/* Upper header segment matching MyAwaaz */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 shadow-sm select-none">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            Premium Multi-SKU Invoice Builder
          </span>
          <h2 className="text-sm font-black text-slate-950 mt-1.5 uppercase tracking-wide">Multi-Product Scheme Ledger Calculator</h2>
          <p className="text-[11px] text-slate-500 mt-0.5">
            Add unlimited unique product SKUs. Real-time automatic freight calculations, value-based discounts, and volume-based slab milestones.
          </p>
        </div>

        <div className="bg-orange-50 border border-orange-200 text-orange-700 rounded-xl p-3 flex items-center gap-2">
          <Receipt className="h-5 w-5 text-orange-650 animate-pulse" />
          <div className="text-[10.5px]">
            <span className="font-extrabold block uppercase tracking-wide">Dynamic Pricing Engine</span>
            <span className="text-slate-500">Auto-evaluating dealer location rules</span>
          </div>
        </div>
      </div>

      {postedSuccess && postedDetails && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-2xl text-xs font-bold leading-relaxed flex items-center gap-2.5 animate-bounce shadow-sm">
          <CheckCircle className="h-5 w-5 shrink-0 stroke-[2.5px] text-emerald-600" />
          <div className="flex-1">
            <p className="font-extrabold">🎉 Multi-SKU Invoice Successfully Cleared & Posted!</p>
            <p className="text-[11px] text-slate-505 font-normal leading-normal">
              Reference code: <span className="font-mono font-bold text-blue-700 bg-blue-50 px-1 py-0.5 rounded border">{postedDetails.ticketNo}</span>. Posted total billing value of <b>₹{Math.round(postedDetails.total).toLocaleString("en-IN")}</b> to {postedDetails.dealer}'s ledger account.
            </p>
          </div>
        </div>
      )}

      {/* Main Grid: Multi-SKU Table Left, Scheme progress displays Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* Left Side: Dynamic Multi-SKU Table Builder (8 cols) */}
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-sm overflow-x-auto">
          
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 border-b border-slate-100 pb-3">
            <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 font-mono">
              <Layers className="h-4.5 w-4.5 text-blue-600" />
              <span>Invoice Columns Specification</span>
            </h3>

            {/* Premium Dealer Searchable Dropdown Selector */}
            <div className="relative min-w-[240px]">
              <label className="block text-[8.5px] font-mono tracking-wider font-bold uppercase text-slate-400 mb-1">
                Select Dealer Client Account
              </label>
              <div className="relative">
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400">
                  <Search className="h-3.5 w-3.5" />
                </span>
                <input
                  type="text"
                  value={dealerSearchQuery}
                  onChange={(e) => {
                    setDealerSearchQuery(e.target.value);
                    setShowDealerDropdown(true);
                  }}
                  onFocus={() => setShowDealerDropdown(true)}
                  placeholder="Type name/city..."
                  className="w-full pl-8 pr-7 py-1.5 border border-slate-200 bg-slate-50 text-slate-800 text-xs font-bold rounded-lg focus:outline-none focus:border-blue-600 focus:bg-white transition"
                />
                <button
                  type="button"
                  onClick={() => setShowDealerDropdown(!showDealerDropdown)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>

              {showDealerDropdown && (
                <div className="absolute left-0 right-0 mt-1 max-h-52 bg-white border border-slate-200 rounded-xl shadow-lg overflow-y-auto z-40 p-1.5 space-y-1">
                  {filteredDealers.map(d => (
                    <div
                      key={d.id}
                      onClick={() => {
                        setSelectedDealerId(d.id);
                        setDealerSearchQuery(`${d.name} (${d.location})`);
                        setShowDealerDropdown(false);
                      }}
                      className={`p-2 hover:bg-blue-50/50 rounded-lg cursor-pointer text-xs transition ${
                        selectedDealerId === d.id ? "bg-blue-50 text-blue-800 font-extrabold" : "text-slate-700"
                      }`}
                    >
                      <div className="flex justify-between">
                        <span className="font-bold">{d.name}</span>
                        <span className="font-mono text-[9px] text-blue-600 font-extrabold bg-blue-50 px-1 rounded">{d.id}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-slate-400 font-mono mt-0.5">
                        <span>City: {d.location}</span>
                        <span>Outstanding: ₹{d.outstanding.toLocaleString("en-IN")}</span>
                      </div>
                    </div>
                  ))}
                  {filteredDealers.length === 0 && (
                    <p className="text-center p-2 text-[10px] text-slate-400">No matched dealers.</p>
                  )}
                </div>
              )}
            </div>
          </div>

          <table className="w-full text-left border-collapse min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-200 text-slate-400 text-[9px] uppercase tracking-wider font-mono font-bold">
                <th className="py-2 pr-2">Product / SKU</th>
                <th className="py-2 pl-1 pr-2">Pack Size</th>
                <th className="py-2 px-2 text-center">Qty (Bags)</th>
                <th className="py-2 px-2 text-right">DLP</th>
                <th className="py-2 px-2 text-right">Base Disc</th>
                <th className="py-2 px-1 text-center">Freight / Kg</th>
                <th className="py-2 px-1 text-center">Scheme Benefit</th>
                <th className="py-2 px-2 text-right">Net Rate</th>
                <th className="py-2 px-2 text-right">Line Total</th>
                <th className="py-2 text-center w-8">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-[11px] font-sans">
              {rowsWithDetails.map((r) => (
                <tr key={r.rowId} className="hover:bg-slate-50/40 transition">
                  {/* Product SKU Smart searchable Selection Column */}
                  <td className="py-3 pr-2 relative w-56">
                    <div className="relative">
                      <input
                        type="text"
                        value={r.searchQuery}
                        onChange={(e) => handleRowSearchChange(r.rowId, e.target.value)}
                        onFocus={() => {
                          // open dropdown for this row and close others
                          setRows(rows.map(row => row.rowId === r.rowId ? { ...row, showDropdown: true } : { ...row, showDropdown: false }));
                        }}
                        placeholder="Type product name/SKU..."
                        className="w-full px-2.5 py-1 text-xs border border-slate-200 rounded-lg bg-slate-50 text-slate-800 font-semibold focus:outline-none focus:border-blue-500 focus:bg-white transition"
                      />
                    </div>

                    {r.showDropdown && (
                      <div className="absolute left-0 mt-1 w-72 bg-white border border-slate-200 rounded-xl shadow-xl overflow-y-auto max-h-52 z-30 p-1.5 space-y-1">
                        {products
                          .filter(p => p.isActive !== false && (
                            p.name.toLowerCase().includes(r.searchQuery.toLowerCase()) || 
                            p.SKU.toLowerCase().includes(r.searchQuery.toLowerCase()) ||
                            p.id.toLowerCase().includes(r.searchQuery.toLowerCase())
                          ))
                          .map(p => (
                            <div
                              key={p.id}
                              onClick={() => handleSelectProduct(r.rowId, p)}
                              className="p-2 hover:bg-slate-50 rounded-lg cursor-pointer text-xs transition"
                            >
                              <div className="flex justify-between font-bold text-slate-800">
                                <span>{p.name}</span>
                                <span className="font-mono text-[9px] bg-sky-50 text-blue-700 px-1 rounded">{p.SKU}</span>
                              </div>
                              <div className="flex justify-between text-[10px] text-slate-400 mt-1 font-mono">
                                <span>Category: {p.category}</span>
                                <span>Base DLP: <b className="text-slate-600">₹{p.DLP}</b></span>
                              </div>
                            </div>
                          ))}
                        {products.filter(p => p.isActive !== false && (
                          p.name.toLowerCase().includes(r.searchQuery.toLowerCase()) || 
                          p.SKU.toLowerCase().includes(r.searchQuery.toLowerCase()) ||
                          p.id.toLowerCase().includes(r.searchQuery.toLowerCase())
                        )).length === 0 && (
                          <p className="text-center p-2 text-[10px] text-slate-400">No matching products found.</p>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Pack size */}
                  <td className="py-3 pl-1 pr-2 text-slate-500 font-mono text-[10px]">
                    {r.selectedProduct ? r.selectedProduct.SKU : "—"}
                  </td>

                  {/* Quantity Input */}
                  <td className="py-3 px-2 w-20">
                    <input
                      type="number"
                      min="1"
                      value={r.qty}
                      onChange={(e) => handleQtyChange(r.rowId, Number(e.target.value))}
                      className="w-16 px-1.5 py-1 border border-slate-200 bg-slate-50 rounded-lg text-center font-bold font-mono focus:outline-none focus:border-blue-500 focus:bg-white transition"
                    />
                  </td>

                  {/* Base DLP */}
                  <td className="py-3 px-2 text-right font-mono text-slate-650">
                    ₹{r.dlp}
                  </td>

                  {/* Discount percentage dynamically calculated */}
                  <td className="py-3 px-2 text-right text-emerald-700 font-mono font-bold">
                    <span>{billDiscountPercent}% </span>
                    <span className="text-[9px] font-normal text-slate-400 block font-sans">(-₹{r.lineDiscountVal})</span>
                  </td>

                  {/* Freight/Kg adjustments */}
                  <td className="py-3 px-1 text-center font-mono text-slate-550">
                    <span>₹{locationRate}</span>
                    <span className="text-[9px] text-slate-400 block font-normal">(+₹{r.logisticCharge})</span>
                  </td>

                  {/* Scheme benefit */}
                  <td className="py-3 px-1 text-center font-mono text-orange-600 font-bold">
                    <span>-₹{r.schemeBenefit}</span>
                    <span className="text-[8px] font-sans font-medium hover:underline cursor-help block text-slate-400">line slab rebate</span>
                  </td>

                  {/* Net rate per bag */}
                  <td className="py-3 px-2 text-right font-mono font-extrabold text-blue-900 border-l border-slate-50 pl-3">
                    ₹{r.netRate}
                  </td>

                  {/* Line Total */}
                  <td className="py-3 px-2 text-right font-mono font-black text-slate-900">
                    ₹{r.lineTotal?.toLocaleString("en-IN")}
                  </td>

                  {/* Remove action button */}
                  <td className="py-3 text-center">
                    <button
                      type="button"
                      onClick={() => handleRemoveRow(r.rowId)}
                      className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-md transition"
                      title="Remove Row"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Add Row Button */}
          <div className="pt-3 flex gap-2 select-none">
            <button
              type="button"
              onClick={handleAddProductRow}
              className="px-4 py-2 border border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-blue-700 font-extrabold text-xs uppercase tracking-wider rounded-xl transition flex items-center gap-1 active:scale-95 shadow-xs"
            >
              <Plus className="h-3.5 w-3.5 stroke-[2.5px]" />
              <span>Add Product</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setRows([]);
              }}
              className="px-4 py-2 text-slate-505 hover:bg-slate-50 font-bold text-xs uppercase rounded-xl transition"
            >
              Clear Builder
            </button>
          </div>

          {/* Total aggregate weight and ledger totals summary box */}
          <div className="mt-4 p-4.5 bg-slate-50 border border-slate-200 rounded-xl grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs select-none">
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono text-slate-400 uppercase font-bold tracking-wider">Total Bags Loaded</span>
              <span className="text-md font-black text-slate-900 block font-mono">{totalBags} bags</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono text-slate-400 uppercase font-bold tracking-wider">Total Dispatch Weight</span>
              <span className="text-md font-black text-slate-900 block font-mono">{totalWeightKg.toLocaleString()} Kg</span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono text-slate-400 uppercase font-bold tracking-wider">Destination Branch Rate</span>
              <span className="text-md font-black text-slate-900 block font-mono">₹{locationRate} / Kg <span className="text-[9.5px] font-sans font-medium text-slate-400">({locName})</span></span>
            </div>
            <div className="space-y-0.5">
              <span className="text-[8px] font-mono text-slate-400 uppercase font-bold tracking-wider">Cumulative Freight Charge</span>
              <span className="text-md font-black text-slate-900 block font-mono">₹{logisticsSum.toLocaleString("en-IN")}</span>
            </div>
          </div>

        </div>

        {/* Right Side: Print Receipt & Slab achieved (4 cols) */}
        <div className="lg:col-span-4 space-y-4 select-none">
          
          {/* Printable Invoice Sheet */}
          <div className="bg-white border-2 border-slate-350 rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden font-mono text-xs">
            
            {/* Top invoice header */}
            <div className="flex justify-between items-start border-b border-dashed border-slate-205 pb-3">
              <div>
                <span className="text-[11px] font-black tracking-tight text-slate-900 uppercase block">GoMax Materials OS</span>
                <span className="text-[8px] text-slate-400 block font-sans">Corporate Dealer Clearing Desk</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] font-bold text-slate-900 block leading-none">TAX INVOICE</span>
                <span className="text-[8px] text-slate-400 block mt-0.5">Date: {new Date().toLocaleDateString("en-IN")}</span>
              </div>
            </div>

            {/* Bill to metadata */}
            <div className="grid grid-cols-2 gap-4 border-b border-slate-100 pb-2.5 text-[10px] font-sans">
              <div>
                <span className="text-[8px] uppercase font-mono tracking-widest text-slate-400 block">BILL TO CUSTOMER</span>
                <b className="text-slate-800 text-[11px] block leading-tight mt-0.5">{activeDealer?.name || "No customer chosen"}</b>
                <span className="text-slate-400 font-mono text-[8.5px] block leading-none mt-0.5">{activeDealer?.location}</span>
              </div>
              <div className="text-right">
                <span className="text-[8px] uppercase font-mono tracking-widest text-slate-400 block">LEDGER STATUS</span>
                <span className="text-slate-750 text-[10.5px] block mt-0.5">Dues: <b>₹{activeDealer?.outstanding.toLocaleString("en-IN")}</b></span>
                <span className="text-[9px] font-bold text-blue-600 font-mono block">Status: {activeDealer?.paymentStatus}</span>
              </div>
            </div>

            {/* Financial summaries */}
            <div className="space-y-1.5 font-mono text-[10px]">
              <div className="flex justify-between text-slate-500">
                <span>Sum of Raw SKU-DLP rates:</span>
                <span className="text-slate-700">₹{rawDlpTotal.toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Value Discount Bracket ({billDiscountPercent}%):</span>
                <span className="text-emerald-700">-₹{Math.round(grossDiscountDeductions).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Volume Slab Cashback credit:</span>
                <span className="text-emerald-700">-₹{Math.round(schemeRevenueDeductions).toLocaleString("en-IN")}</span>
              </div>
              <div className="flex justify-between text-slate-500">
                <span>Calculated Freight Charges:</span>
                <span className="text-slate-700">+₹{Math.round(logisticsSum).toLocaleString("en-IN")}</span>
              </div>

              {/* GST and totals block */}
              <div className="border-t border-slate-150 pt-2.5 space-y-1.5">
                <div className="flex justify-between text-slate-500">
                  <span>Gross Valuation Billing:</span>
                  <span className="text-slate-800">₹{Math.round(calculatedLineTotalsSum).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between text-slate-500 border-b border-slate-100 pb-2">
                  <span>Standard CGST + SGST (18% GST):</span>
                  <span className="text-slate-800">₹{Math.round(totalGst).toLocaleString("en-IN")}</span>
                </div>
                <div className="flex justify-between items-center pt-1.5">
                  <span className="font-sans font-extrabold text-[#ea580c] uppercase text-xs">GRAND INVOICE BILL:</span>
                  <span className="text-[#ea580c] font-black text-sm">₹{Math.round(grandInvoiceTotal).toLocaleString("en-IN")}</span>
                </div>
              </div>

            </div>

            {/* Bottom watermark */}
            <div className="border-t border-dashed border-slate-200 pt-2 text-center text-slate-400 text-[8px] uppercase tracking-wider font-mono">
              ★ {activeDealer?.location?.toUpperCase()} LOGISTICS CIRCLE CLEAR ★
            </div>

          </div>

          {/* Dynamic Achieved Slabs Progress Card (Item 5) */}
          <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-2.5 font-sans">
            <h4 className="text-[10px] uppercase tracking-wider text-slate-400 font-mono font-bold flex items-center justify-between">
              <span>Sovereign Progressive Pot</span>
              <Award className="h-4 w-4 text-orange-600" />
            </h4>

            <div className="p-2.5 bg-white border border-slate-200 rounded-xl">
              <span className="text-[9px] text-slate-405 font-mono uppercase block font-bold leading-none">Current Active Tier</span>
              <span className="font-extrabold text-blue-900 text-xs block mt-1 uppercase tracking-tight">{currentSovereignSlab}</span>
            </div>

            {gapBags > 0 ? (
              <div className="space-y-2">
                <div className="flex justify-between text-[10.5px]">
                  <span className="text-slate-500">Progress to next payout bracket:</span>
                  <span className="text-orange-600 font-mono font-extrabold">{progressPct}%</span>
                </div>
                <div className="w-full bg-slate-250 h-2 rounded-full overflow-hidden border border-slate-200/50">
                  <div 
                    className="bg-brand-orange h-full rounded-full transition-all duration-300" 
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 leading-normal font-medium leading-relaxed">
                  Projected purchase: {totalBagsProjected} bags. You need <b className="text-slate-850">{gapBags} more bags</b> to unlock the prestigious next slab structure: <b>{nextSovereignSlab}</b>.
                </p>
              </div>
            ) : (
              <div className="p-3.5 bg-emerald-50 border border-emerald-150 rounded-xl text-[10px] text-emerald-800 space-y-1">
                <Sparkles className="h-4.5 w-4.5 text-emerald-600 animate-pulse" />
                <p className="font-black uppercase">MAX INCENTIVE TIER PASSED!</p>
                <p className="text-slate-500 font-normal leading-relaxed">Dealer has achieved the highest Sovereign payouts level. Ultimate rebate cashbacks are completely unlocked!</p>
              </div>
            )}
          </div>

          {/* Printable Rules References tab shortcut */}
          <div className="p-3.5 bg-blue-50/40 border border-blue-150 rounded-xl text-[10px] text-slate-600 flex items-start gap-2 select-none leading-relaxed">
            <HelpCircle className="h-4.5 w-4.5 text-blue-600 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold block text-slate-800">Dynamic Discount Slabs applied:</span>
              <p className="mt-0.5">Slabs range from 12% &lt;50k up to 18% &gt;2.5L. Adjustments are instantly compiled into Net Rates.</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-2 text-xs font-bold uppercase select-none font-sans">
            <button
              onClick={handlePostInvoice}
              className="flex-1 py-3 bg-brand-orange hover:bg-brand-orange-hover text-white font-extrabold uppercase rounded-xl tracking-wider shadow border-t border-white/20 transition flex items-center justify-center gap-1.5 active:scale-95"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Verify & Post Invoice</span>
            </button>
            <button
              onClick={() => {
                setRows([
                  {
                    rowId: `row-${Date.now()}`,
                    selectedProduct: products[0],
                    searchQuery: products[0]?.name || "",
                    showDropdown: false,
                    qty: 120
                  }
                ]);
              }}
              className="px-4 py-3 border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 rounded-xl transition active:scale-95"
            >
              Reset
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
