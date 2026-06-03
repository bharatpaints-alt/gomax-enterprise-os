import React, { useState } from "react";
import { 
  Archive, 
  TrendingUp, 
  TrendingDown, 
  AlertCircle, 
  ArrowUpRight, 
  Upload, 
  FileText, 
  Check, 
  Sparkles,
  ArrowRight
} from "lucide-react";
import { Product } from "../types";

interface InventoryItem {
  productId: string;
  name: string;
  sku: string;
  opening: number;
  purchases: number;
  sales: number;
  returns: number;
  closing: number;
  minLimit: number;
  speed: "Fast" | "Medium" | "Slow";
}

interface InventoryDashboardProps {
  products: Product[];
  onAddOrder?: (order: any) => void;
  activeDealerId?: string;
}

export default function InventoryDashboard({ products, onAddOrder, activeDealerId }: InventoryDashboardProps) {
  // Mock live state for dealer inventory
  const [inventoryList, setInventoryList] = useState<InventoryItem[]>([
    { productId: "P01", name: "GoMax Gold Tile Adhesive (C1TE)", sku: "20 Kg Bag", opening: 400, purchases: 500, sales: 320, returns: 5, closing: 585, minLimit: 150, speed: "Fast" },
    { productId: "P02", name: "GoMax Silver Star (Type-1) TS-01", sku: "20 Kg Bag", opening: 600, purchases: 1000, sales: 850, returns: 0, closing: 750, minLimit: 200, speed: "Fast" },
    { productId: "P03", name: "GoMax Diamond Platinum (Type-3) TS-02", sku: "20 Kg Bag", opening: 200, purchases: 300, sales: 180, returns: 4, closing: 316, minLimit: 100, speed: "Medium" },
    { productId: "P04", name: "GoMax Super White Wall Putty", sku: "40 Kg Bag", opening: 150, purchases: 400, sales: 380, returns: 0, closing: 170, minLimit: 120, speed: "Fast" },
    { productId: "P05", name: "GoMax Star Grout - Water Resistant", sku: "5 Kg Pouch", opening: 100, purchases: 0, sales: 40, returns: 0, closing: 60, minLimit: 80, speed: "Slow" },
    { productId: "P06", name: "GoMax Acrylic Undercoat Primer", sku: "20 Litre Pail", opening: 80, purchases: 0, sales: 45, returns: 5, closing: 30, minLimit: 40, speed: "Slow" },
  ]);

  // Bill/Invoice upload states
  const [isUploading, setIsUploading] = useState(false);
  const [extractedInvoice, setExtractedInvoice] = useState<any | null>(null);
  const [selectedProduct, setSelectedProduct] = useState("");
  const [quantity, setQuantity] = useState(100);
  const [invoiceNo, setInvoiceNo] = useState("INV-889102");
  const [isSuccess, setIsSuccess] = useState(false);

  // Stats calculation
  const totalOpening = inventoryList.reduce((acc, c) => acc + c.opening, 0);
  const totalPurchases = inventoryList.reduce((acc, c) => acc + c.purchases, 0);
  const totalSales = inventoryList.reduce((acc, c) => acc + c.sales, 0);
  const totalReturns = inventoryList.reduce((acc, c) => acc + c.returns, 0);
  const totalClosing = inventoryList.reduce((acc, c) => acc + c.closing, 0);

  // Trigger Mock OCR Extraction
  const handleSimulateInvoiceUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files || e.target.files.length === 0) return;
    setIsUploading(true);
    setIsSuccess(false);

    // Simulate OCR API pipeline trigger
    setTimeout(() => {
      const randomProduct = products[Math.floor(Math.random() * products.length)] || products[0];
      const randomQty = Math.floor(Math.random() * 4 + 1) * 100; // 100 to 400 bags
      const randomInvoice = `GMX-IN-2026-${Math.floor(10000 + Math.random() * 90000)}`;
      
      setExtractedInvoice({
        productName: randomProduct.name,
        productId: randomProduct.id,
        sku: randomProduct.SKU,
        qty: randomQty,
        dlp: randomProduct.DLP,
        tax: Math.round(randomProduct.DLP * randomQty * 0.18),
        totalAmt: Math.round(randomProduct.DLP * randomQty * 1.18),
        invoiceNo: randomInvoice,
        date: new Date().toISOString().split("T")[0]
      });
      setIsUploading(false);
    }, 1800);
  };

  // Commit OCR Details to Inventory & Ledger
  const handleCommitInvoice = () => {
    if (!extractedInvoice) return;

    // Update state lists
    setInventoryList(prev => prev.map(item => {
      if (item.productId === extractedInvoice.productId) {
        return {
          ...item,
          purchases: item.purchases + extractedInvoice.qty,
          closing: item.closing + extractedInvoice.qty
        };
      }
      return item;
    }));

    setIsSuccess(true);
    setTimeout(() => {
      setExtractedInvoice(null);
      setIsSuccess(false);
    }, 3000);
  };

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white border border-slate-200 p-6 rounded-xl gap-4">
        <div>
          <span className="text-[10px] uppercase font-mono font-black text-brand-accent bg-blue-50 border border-blue-200 px-2 py-0.5 rounded tracking-widest">
            Dealer Stock Ledger
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1">Live Dealer Inventory & Bill Audit</h2>
          <p className="text-xs text-slate-500 mt-0.5">Track opening-closing stocks, product speeds, and automate stock increments via sales invoices upload.</p>
        </div>

        <div className="flex items-center gap-2">
          <label className="cursor-pointer bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-2 transition active:scale-95 shadow-md">
            <Upload className="h-4 w-4" />
            <span>Upload Billing Statement</span>
            <input 
              type="file" 
              accept=".pdf,image/*,.csv" 
              className="hidden" 
              onChange={handleSimulateInvoiceUpload} 
            />
          </label>
        </div>
      </div>

      {/* KPI Indicators */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono tracking-wider">Opening Stock</span>
          <span className="text-lg font-bold text-slate-800 font-mono block mt-1">{totalOpening.toLocaleString()} Bags</span>
          <span className="text-[9px] text-slate-400 block font-sans">At start of month cycle</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono tracking-wider">Total Purchases</span>
          <span className="text-lg font-bold text-blue-600 font-mono block mt-1">+{totalPurchases.toLocaleString()} Bags</span>
          <span className="text-[9px] text-emerald-600 block font-sans flex items-center gap-0.5">
            <TrendingUp className="h-3 w-3" /> Inward dispatches verified
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono tracking-wider">Sales Disbursed</span>
          <span className="text-lg font-bold text-orange-600 font-mono block mt-1">-{totalSales.toLocaleString()} Bags</span>
          <span className="text-[9px] text-orange-600 block font-sans flex items-center gap-0.5">
            <TrendingDown className="h-3 w-3" /> Merchant ledger deliveries
          </span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono tracking-wider">Returns Tracked</span>
          <span className="text-lg font-bold text-slate-600 font-mono block mt-1">{totalReturns.toLocaleString()} Bags</span>
          <span className="text-[9px] text-red-500 block font-sans">Damaged or moisture claims</span>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200 col-span-2 md:col-span-1">
          <span className="text-[10px] text-slate-400 font-bold block uppercase font-mono tracking-wider">Closing Balance</span>
          <span className="text-lg font-bold text-emerald-600 font-mono block mt-1">{totalClosing.toLocaleString()} Bags</span>
          <span className="text-[9px] text-slate-400 block font-sans">Calculated asset net valuation</span>
        </div>
      </div>

      {/* OCR Simulator Flow */}
      {isUploading && (
        <div className="bg-white p-8 rounded-xl border border-slate-200 text-center space-y-3 flex flex-col items-center justify-center animate-pulse">
          <div className="w-10 h-10 border-4 border-slate-200 border-t-brand-accent rounded-full animate-spin"></div>
          <span className="text-xs font-mono font-bold text-brand-accent uppercase tracking-wider block">GoMax OS Invoice AI Scanning Engine</span>
          <p className="text-xs text-slate-500">Extracting SKU parameters, quantities, tax invoices ledger allocations, and dates...</p>
        </div>
      )}

      {extractedInvoice && (
        <div className="bg-blue-50/50 border border-blue-200 p-6 rounded-xl space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono text-brand-accent font-bold uppercase">
            <Sparkles className="h-4.5 w-4.5 text-brand-orange animate-pulse" />
            <span>GoMax OS OCR Smart Invoice Parser Results</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 bg-white p-4 rounded-lg border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 block uppercase font-mono text-[9px]">Invoice Reference</span>
              <span className="font-bold text-slate-800">{extractedInvoice.invoiceNo}</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-mono text-[9px]">Extracted SKU</span>
              <span className="font-bold text-slate-800">{extractedInvoice.productName} ({extractedInvoice.sku})</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-mono text-[9px]">Bags Quantity</span>
              <span className="font-bold text-brand-accent font-mono text-sm">{extractedInvoice.qty} Bags</span>
            </div>
            <div>
              <span className="text-slate-400 block uppercase font-mono text-[9px]">Billed Amount (GST Inc)</span>
              <span className="font-bold text-emerald-600 font-mono text-sm">₹{extractedInvoice.totalAmt.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {isSuccess ? (
              <div className="bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs px-4 py-2 rounded-lg flex items-center gap-2 font-bold animate-bounce">
                <Check className="h-4 w-4" />
                <span>Inventory stock ledger incremented successfully +{extractedInvoice.qty} !</span>
              </div>
            ) : (
              <>
                <button
                  onClick={handleCommitInvoice}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-5 py-2 rounded-lg flex items-center gap-2 transition"
                >
                  <span>Verify and Update My Inventory</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => setExtractedInvoice(null)}
                  className="bg-transparent hover:bg-slate-100 text-slate-500 text-xs font-semibold px-4 py-2 rounded-lg transition"
                >
                  Cancel
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {/* Main Stock Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Product-Level Inventory Matrix</h3>
          <span className="text-[10px] uppercase font-mono bg-orange-100 border border-orange-200 text-brand-orange px-2 py-0.5 rounded">
            Low stock thresholds automated
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600">
            <thead className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-400 uppercase font-mono">
              <tr>
                <th className="p-4">SKU / Adhesive Details</th>
                <th className="p-4 text-center">Opening</th>
                <th className="p-4 text-center">Purchases</th>
                <th className="p-4 text-center">Sales</th>
                <th className="p-4 text-center">Returns</th>
                <th className="p-4 text-center">Closing Balance</th>
                <th className="p-4 text-center">Velocity Tag</th>
                <th className="p-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inventoryList.map(item => {
                const isLow = item.closing < item.minLimit;
                return (
                  <tr key={item.productId} className="hover:bg-slate-50/50 transition">
                    <td className="p-4">
                      <div className="font-semibold text-slate-800">{item.name}</div>
                      <div className="text-[10px] text-slate-400 font-mono mt-0.5">{item.sku} • ID: {item.productId}</div>
                    </td>
                    <td className="p-4 text-center font-mono">{item.opening}</td>
                    <td className="p-4 text-center text-blue-600 font-mono font-medium">+{item.purchases}</td>
                    <td className="p-4 text-center text-orange-600 font-mono font-medium">-{item.sales}</td>
                    <td className="p-4 text-center text-slate-500 font-mono">{item.returns}</td>
                    <td className={`p-4 text-center font-bold font-mono ${isLow ? 'text-red-600 font-black' : 'text-slate-800'}`}>
                      {item.closing} Bags
                    </td>
                    <td className="p-4 text-center">
                      <span className={`px-2 py-0.5 text-[9px] rounded-full font-bold uppercase ${
                        item.speed === 'Fast' 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : item.speed === 'Medium' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-slate-100 text-slate-800'
                      }`}>
                        {item.speed} SPEED
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {isLow ? (
                        <span className="inline-flex items-center gap-1 text-[9px] font-black tracking-wider text-red-600 bg-red-50 border border-red-200 px-2 py-0.5 rounded uppercase font-mono">
                          <AlertCircle className="h-3 w-3" /> Low Stock
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-[9px] font-bold tracking-wider text-emerald-600 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded uppercase font-mono">
                          Surplus
                        </span>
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
