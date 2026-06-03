import React, { useState } from "react";
import { 
  Search, 
  Filter, 
  Heart, 
  Scan, 
  Layers, 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  ArrowLeftRight, 
  Sparkles, 
  Package, 
  ExternalLink,
  ChevronRight,
  Camera,
  Flame,
  Check,
  ShoppingCart,
  Trash2,
  Mic,
  Volume2,
  FileText
} from "lucide-react";
import { Product } from "../types";

interface ProductCatalogProps {
  products: Product[];
  onAddOrder?: (order: any) => void;
  onNavigateView: (view: string) => void;
  activeDealerId?: string;
  dealers?: any[];
}

// Extra catalog parameters for a rich experience
const PRODUCT_SPECS: Record<string, {
  packSize: string;
  stockQty: number;
  tags: ("Fast Moving" | "Recommended" | "Recently Ordered")[];
  features: string[];
  coverage: string;
  dryingTime: string;
}> = {
  "P01": { 
    packSize: "20 Kg Bag", 
    stockQty: 420, 
    tags: ["Recently Ordered"], 
    features: ["Heavy tile adhesion", "Zero slake time", "High sag resistance"],
    coverage: "55-60 sq.ft per bag at 6mm thickness",
    dryingTime: "24 Hours"
  },
  "P02": { 
    packSize: "20 Kg Bag", 
    stockQty: 850, 
    tags: ["Fast Moving", "Recommended"], 
    features: ["Eco-friendly polymers", "Excellent slip resistance", "Water saving moisture control"],
    coverage: "60-65 sq.ft per bag at 4mm thickness",
    dryingTime: "12 Hours"
  },
  "P03": { 
    packSize: "20 Kg Bag", 
    stockQty: 180, 
    tags: ["Recommended"], 
    features: ["High vibration dampening", "Heavy cladding approved", "Resilient shock absorbency"],
    coverage: "45-50 sq.ft per bag at 6mm thickness",
    dryingTime: "36 Hours"
  },
  "P04": { 
    packSize: "40 Kg Bag", 
    stockQty: 950, 
    tags: ["Fast Moving"], 
    features: ["Sub-micron particles", "Smooth finish", "Extremely white density rating"],
    coverage: "14-16 sq.ft per Kg (2 coats)",
    dryingTime: "6-8 Hours"
  },
  "P05": { 
    packSize: "5 Kg Pouch", 
    stockQty: 320, 
    tags: ["Recently Ordered"], 
    features: ["Non-shrinking grout formulation", "Mildew resistant", "Stain shield technology"],
    coverage: "Depending on joint width (average 80-120 sq.ft)",
    dryingTime: "4 Hours"
  },
  "P06": { 
    packSize: "20 Litre Pail", 
    stockQty: 110, 
    tags: ["Recommended"], 
    features: ["Alkali resistance", "Acrylic binders premium blend", "Peeling mitigation structural coat"],
    coverage: "100-120 sq.ft per Litre (1 coat)",
    dryingTime: "2-4 Hours"
  },
  "P07": { 
    packSize: "20 Litre Pail", 
    stockQty: 65, 
    tags: ["Fast Moving", "Recently Ordered"], 
    features: ["Elastomeric weather protective grid", "Anti-algal growth guarantees", "UPF 50+ heat reflectivity"],
    coverage: "50-65 sq.ft per Litre (2 coats)",
    dryingTime: "4-6 Hours"
  }
};

export default function ProductCatalog({ 
  products, 
  onAddOrder, 
  onNavigateView,
  activeDealerId = "D01",
  dealers = []
}: ProductCatalogProps) {
  
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedTagFit, setSelectedTagFit] = useState<string>("All");
  const [favorites, setFavorites] = useState<string[]>(["P01", "P04"]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [showCompareModal, setShowCompareModal] = useState(false);
  
  // Cart state
  const [cart, setCart] = useState<Record<string, number>>({});
  const [showCartPanel, setShowCartPanel] = useState(false);
  const [draftSaved, setDraftSaved] = useState(false);

  // Voice command states
  const [isVoiceRecording, setIsVoiceRecording] = useState(false);
  const [voiceResult, setVoiceResult] = useState<string | null>(null);

  // Barcode scanner simulator states
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<Product | null>(null);

  // Filter products cleanly
  const categories = ["All", "Paints", "Tile Adhesive", "Wall Putty", "Grout"];
  const tagsFilter = ["All", "Fast Moving", "Recommended", "Recently Ordered"];

  const toggleFavorite = (productId: string) => {
    setFavorites(prev => 
      prev.includes(productId) ? prev.filter(id => id !== productId) : [...prev, productId]
    );
  };

  const handleCompareToggle = (productId: string) => {
    setCompareIds(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      }
      if (prev.length >= 3) {
        alert("You can compare up to 3 products side-by-side!");
        return prev;
      }
      return [...prev, productId];
    });
  };

  const addToCart = (productId: string, qty: number = 50) => {
    setCart(prev => ({
      ...prev,
      [productId]: (prev[productId] || 0) + qty
    }));
    // Open cart for user feedback
    setShowCartPanel(true);
  };

  const updateCartQty = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart(prev => ({
      ...prev,
      [productId]: qty
    }));
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => {
      const copy = { ...prev };
      delete copy[productId];
      return copy;
    });
  };

  // Simulate Speak Order
  const startVoiceOrderSim = () => {
    setIsVoiceRecording(true);
    setVoiceResult(null);
    setTimeout(() => {
      setIsVoiceRecording(false);
      const text = "Suresh paints order me fifty Gold Tile Adhesive and eighty White Putty";
      setVoiceResult(text);
      // Auto-load items into cart!
      setCart(prev => ({
        ...prev,
        "P01": (prev["P01"] || 0) + 50,
        "P04": (prev["P04"] || 0) + 80
      }));
      setShowCartPanel(true);
    }, 2000);
  };

  const triggerMockScan = () => {
    setIsScanning(true);
    setScanResult(null);
    setTimeout(() => {
      const randomIndex = Math.floor(Math.random() * products.length);
      setScanResult(products[randomIndex]);
      setIsScanning(false);
    }, 1800);
  };

  const handleCheckoutCart = () => {
    if (Object.keys(cart).length === 0) return;
    if (!onAddOrder) return;

    // Pick target dealer info
    const dId = activeDealerId || "D01";
    const d = dealers.find(dl => dl.id === dId) || { id: "D01", name: "Gupta Paints & Co.", location: "Guwahati Centre" };

    // Loop items and add order invoices
    Object.entries(cart).forEach(([prodId, quantity]) => {
      const p = products.find(prod => prod.id === prodId);
      if (p) {
        onAddOrder({
          dealerId: d.id,
          dealerName: d.name,
          product: p.name,
          sku: p.SKU,
          quantity: quantity,
          dlp: p.DLP,
          discount: p.baseDiscount || 5,
          schemeBenefit: 10,
          paymentStatus: "Pending",
          location: d.location
        });
      }
    });

    setCart({});
    setShowCartPanel(false);
    alert(`Order for ${d.name} submitted successfully and logged to ledger!`);
  };

  const handleSaveDraft = () => {
    setDraftSaved(true);
    setTimeout(() => {
      setDraftSaved(false);
      setShowCartPanel(false);
    }, 1500);
  };

  const filteredProducts = products.filter(p => {
    const specs = PRODUCT_SPECS[p.id] || { tags: [], packSize: "" };
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.id.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || p.category === selectedCategory;
    const matchesTag = selectedTagFit === "All" || specs.tags.includes(selectedTagFit as any);
    return matchesSearch && matchesCategory && matchesTag;
  });

  // Calculate cart metrics
  const cartItemCount: number = Object.values(cart).reduce((sum: number, q: any) => sum + Number(q), 0) as number;
  const cartSubtotal: number = Object.entries(cart).reduce((sum: number, [pId, q]: [string, any]) => {
    const p = products.find(prod => prod.id === pId);
    return sum + (p ? p.DLP * Number(q) : 0);
  }, 0) as number;

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Header with Catalog Stats (Premium Light Theme GoMax UI) */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-mono font-black text-brand-accent bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded tracking-widest">
            GoMax OS Product Ledger
          </span>
          <h2 className="text-xl font-bold text-slate-950 mt-2 uppercase tracking-tight">Enterprise Paint & Material Master</h2>
          <p className="text-xs text-slate-500 mt-1">Explore design-rich formulations, track packing indexes, assess real-time depot inventory, and order via persistent cart.</p>
        </div>

        <div className="flex flex-wrap gap-2">
          {compareIds.length > 0 && (
            <button
              onClick={() => setShowCompareModal(true)}
              className="px-4 py-2 bg-blue-50 border border-blue-200 hover:bg-blue-100 font-extrabold text-brand-accent text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition"
            >
              <ArrowLeftRight className="h-4 w-4 animate-pulse text-brand-orange" />
              <span>Compare ({compareIds.length})</span>
            </button>
          )}

          <button
            onClick={startVoiceOrderSim}
            className={`px-4 py-2 ${isVoiceRecording ? 'bg-rose-500 text-white' : 'bg-orange-50 text-brand-orange border border-orange-200'} hover:bg-orange-100 font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition`}
          >
            <Mic className={`h-4 w-4 ${isVoiceRecording ? 'animate-ping' : ''}`} />
            <span>{isVoiceRecording ? "Listening..." : "Voice Order"}</span>
          </button>

          <button
            onClick={triggerMockScan}
            disabled={isScanning}
            className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition shadow"
          >
            <Scan className="h-4 w-4 stroke-[2.5]" />
            <span>{isScanning ? "Scanning..." : "Scan Barrel"}</span>
          </button>

          {cartItemCount > 0 && (
            <button
              onClick={() => setShowCartPanel(true)}
              className="relative px-4 py-2 bg-brand-orange hover:bg-brand-orange-hover text-white font-bold text-xs uppercase tracking-wider rounded-xl flex items-center gap-1.5 transition shadow"
            >
              <ShoppingCart className="h-4 w-4" />
              <span>Cart ({cartItemCount})</span>
            </button>
          )}
        </div>
      </div>

      {/* Voice Assistant Speech Order Simulation Toast */}
      {voiceResult && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl flex items-center justify-between text-xs animate-fade-in shadow-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <Volume2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>Voice recognized phrase: <b className="text-slate-900">"{voiceResult}"</b>. Items have been loaded into cart!</span>
          </div>
          <button onClick={() => setVoiceResult(null)} className="text-[10px] font-mono hover:underline text-slate-400">Dimiss</button>
        </div>
      )}

      {/* Barcode Scan Simulation Panel overlay */}
      {isScanning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-sm p-6 bg-white border border-slate-200 rounded-2xl space-y-4 text-center shadow-2xl">
            <h3 className="text-slate-900 text-sm font-black uppercase tracking-widest font-mono">Simulating Depot Scanner</h3>
            
            <div className="relative h-44 w-full bg-slate-950 rounded-lg flex items-center justify-center overflow-hidden">
              {/* Laser animation */}
              <div className="absolute top-0 left-0 right-0 h-1 bg-brand-orange animate-bounce" style={{ animationDuration: '1.5s' }} />
              <Camera className="h-10 w-10 text-slate-700 animate-pulse" />
              <div className="absolute bottom-3 text-[9px] font-mono text-slate-500 uppercase tracking-widest">
                Align GoMax barrel tag in bounds
              </div>
            </div>

            <p className="text-xs text-slate-500">Triggering optical barcode capture over regional factory product SKU databases...</p>
            <button
              onClick={() => setIsScanning(false)}
              className="text-xs text-red-600 font-bold hover:underline"
            >
              Cancel Scan
            </button>
          </div>
        </div>
      )}

      {/* Barcode scan success dialog */}
      {scanResult && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md p-6 bg-white border border-slate-200 rounded-2xl space-y-5 shadow-2xl">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <div className="flex items-center gap-1.5 text-slate-800 text-xs font-mono font-bold uppercase">
                <Check className="h-4 w-4 bg-emerald-500 text-white rounded-full p-0.5" />
                <span>Barcode Match Identified!</span>
              </div>
              <button onClick={() => setScanResult(null)} className="text-slate-400 hover:text-slate-600 text-xs font-mono">Close</button>
            </div>

            <div className="flex gap-4 items-start bg-slate-50 p-4 rounded-xl border border-slate-100">
              <div className="p-3 bg-blue-50 text-brand-accent rounded-lg border border-blue-100">
                <Package className="h-6 w-6" />
              </div>
              <div className="space-y-1 min-w-0">
                <span className="text-[9px] text-[#2563eb] uppercase font-mono font-bold bg-blue-50 border border-blue-100 px-2 py-0.5 rounded leading-none block w-fit">
                  {scanResult.category}
                </span>
                <h4 className="text-slate-900 text-xs font-bold leading-tight truncate">{scanResult.name}</h4>
                <p className="text-[10px] text-slate-500 font-mono">SKU: {scanResult.SKU} • List Price: ₹{scanResult.DLP}/Bag</p>
              </div>
            </div>

            <div className="space-y-2.5 text-xs text-slate-600">
              <div className="flex justify-between font-mono">
                <span>Depot Stock:</span>
                <span className="text-emerald-600 font-bold font-sans">
                  {PRODUCT_SPECS[scanResult.id]?.stockQty ?? 250} Items (Surplus)
                </span>
              </div>
              <div className="flex justify-between font-mono">
                <span>Standard Discount:</span>
                <span className="text-slate-800">{scanResult.baseDiscount}% Default</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>Recommended Coverage:</span>
                <span className="text-slate-500 font-sans">
                  {PRODUCT_SPECS[scanResult.id]?.coverage ?? "Standard wall thickness"}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => {
                  addToCart(scanResult.id, 100);
                  setScanResult(null);
                }}
                className="flex-1 py-2.5 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-extrabold uppercase rounded-lg text-center transition shadow-sm"
              >
                Add 100 Bags to Cart
              </button>
              <button
                onClick={() => setScanResult(null)}
                className="flex-1 py-2.5 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold uppercase rounded-lg text-center transition"
              >
                Close Spec Panel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 2. Filters & Searches Section */}
      <div className="p-4 bg-white rounded-2xl border border-slate-200 space-y-4 shadow-sm">
        <div className="flex flex-col lg:flex-row gap-4 justify-between items-start lg:items-center">
          
          {/* Search bar */}
          <div className="relative w-full lg:max-w-md">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search by product name, SKU, category id..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-sans text-slate-800 placeholder-slate-400 focus:outline-none focus:border-brand-accent focus:bg-white transition"
            />
          </div>

          {/* Favorites filter status */}
          <div className="flex items-center gap-1.5 text-xs text-slate-500 italic">
            <span>Favorites list: <b>{favorites.length} formulations</b></span>
          </div>
        </div>

        {/* Category Filters Tab list */}
        <div className="flex flex-wrap items-center gap-3 border-t border-slate-100 pt-3.5">
          <div className="flex items-center gap-1 text-[10px] text-slate-400 uppercase font-mono font-bold mr-1.5">
            <Filter className="h-3 w-3" />
            <span>Category:</span>
          </div>
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition ${
                selectedCategory === cat 
                  ? "bg-brand-accent text-white font-extrabold" 
                  : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {cat}
            </button>
          ))}

          <div className="mx-2 h-4 w-[1px] bg-slate-200 invisible lg:block" />

          <div className="flex items-center gap-1 text-[10px] text-slate-400 uppercase font-mono font-bold mr-1.5">
            <Flame className="h-3 w-3 text-brand-orange" />
            <span>Market Tags:</span>
          </div>
          {tagsFilter.map(tg => (
            <button
              key={tg}
              onClick={() => setSelectedTagFit(tg)}
              className={`px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition ${
                selectedTagFit === tg 
                  ? "bg-brand-orange text-white font-bold" 
                  : "bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {tg}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Product Catalog Card Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProducts.map(p => {
          const spec = PRODUCT_SPECS[p.id] || { 
            packSize: p.SKU, 
            stockQty: 300, 
            tags: [], 
            features: [],
            coverage: "Standard distribution",
            dryingTime: "N/A"
          };
          const isFav = favorites.includes(p.id);
          const isComparing = compareIds.includes(p.id);

          return (
            <div 
              key={p.id}
              className="bg-white border border-slate-200 hover:border-brand-accent/20 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
              id={`product-card-${p.id}`}
            >
              {/* Product Card Top Info Box */}
              <div className="relative p-5 bg-gradient-to-br from-slate-50 to-white h-36 flex flex-col justify-between border-b border-slate-100">
                <div className="flex justify-between items-start">
                  <div className="flex flex-col gap-1">
                    <span className="text-[8.5px] font-mono tracking-widest text-[#1e40af] bg-blue-50 border border-blue-100 w-fit px-1.5 py-0.5 rounded leading-none block font-black uppercase">
                      Code: {p.id}
                    </span>
                    <span className="text-[10px] text-slate-600 font-bold mt-1 bg-slate-100 rounded-full px-2 py-0.5 w-fit border border-slate-200">
                      {p.category}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => toggleFavorite(p.id)}
                      className={`p-1.5 rounded-full border transition cursor-pointer ${
                        isFav 
                          ? "bg-rose-50 border-rose-200 text-rose-500" 
                          : "bg-white border-slate-200 text-slate-400 hover:text-slate-600 hover:bg-slate-50"
                      }`}
                      title={isFav ? "Remove Favorite" : "Save as Favorite"}
                    >
                      <Heart className={`h-4 w-4 ${isFav ? "fill-current" : ""}`} />
                    </button>
                    
                    <button
                      onClick={() => handleCompareToggle(p.id)}
                      className={`p-1.5 rounded-full border transition cursor-pointer ${
                        isComparing 
                          ? "bg-blue-50 border-blue-400 text-blue-600 font-bold" 
                          : "bg-white border-slate-200 text-slate-400 hover:text-blue-500 hover:bg-slate-50"
                      }`}
                      title="Compare Specification Details"
                    >
                      <ArrowLeftRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mt-2 select-none">
                  {spec.tags.includes("Fast Moving") && (
                    <span className="text-[8px] font-mono font-bold bg-orange-50 text-brand-orange border border-orange-200 rounded px-1.5 py-0.5 uppercase tracking-widest flex items-center gap-0.5">
                      <Flame className="h-2 w-2 text-brand-orange fill-current animate-pulse" />
                      <span>Fast Moving</span>
                    </span>
                  )}
                  {spec.tags.includes("Recommended") && (
                    <span className="text-[8px] font-mono font-bold bg-blue-50 text-brand-accent border border-blue-200 rounded px-1.5 py-0.5 uppercase tracking-widest">
                      ★ Recommended
                    </span>
                  )}
                  {spec.tags.includes("Recently Ordered") && (
                    <span className="text-[8px] font-mono font-bold bg-purple-50 text-purple-700 border border-purple-200 rounded px-1.5 py-0.5 uppercase tracking-widest">
                      ✦ Recently Ordered
                    </span>
                  )}
                </div>

                {/* Ambient graphic icon */}
                <div className="absolute right-3 bottom-2 text-slate-200/40 pointer-events-none select-none">
                  <Package className="h-16 w-16" />
                </div>
              </div>

              {/* Product details body */}
              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="text-slate-900 text-xs font-bold leading-tight line-clamp-2 uppercase min-h-[2.5rem]">
                    {p.name}
                  </h3>

                  {/* Pricing Details List */}
                  <div className="grid grid-cols-2 gap-4 mt-3 py-2.5 px-3 rounded-lg bg-slate-50 border border-slate-200 font-mono text-[10.5px]">
                    <div>
                      <span className="text-[8px] text-slate-400 block leading-tight font-sans uppercase">Pack Sizing:</span>
                      <span className="text-slate-800 font-bold">{spec.packSize}</span>
                    </div>
                    <div>
                      <span className="text-[8px] text-slate-400 block leading-tight font-sans uppercase">Franchise Price:</span>
                      <span className="text-brand-accent font-bold">₹{p.DLP.toLocaleString("en-IN")}</span>
                    </div>
                  </div>

                  {/* Specs list */}
                  <ul className="mt-3.5 space-y-1.5 text-[10.5px] text-slate-500">
                    <li className="flex items-center gap-1.5">
                      <span className="h-1 w-1 bg-brand-orange rounded-full" />
                      <span>Drying Metric: <b className="text-slate-700">{spec.dryingTime}</b></span>
                    </li>
                    <li className="flex items-center gap-1.5">
                      <span className="h-1 w-1 bg-brand-orange rounded-full" />
                      <span>Est. Area Coverage: <span className="text-slate-700 font-medium">{spec.coverage}</span></span>
                    </li>
                  </ul>
                </div>

                {/* Stock values & Cart Controls */}
                <div className="pt-4 border-t border-slate-100 space-y-3">
                  <div className="flex justify-between items-center text-[10.5px]">
                    <span className="text-slate-400">Depot Availability:</span>
                    <span className={`font-mono font-bold px-1.5 py-0.5 rounded text-[9.5px] ${
                      spec.stockQty > 200 ? "text-emerald-700 bg-emerald-50 border border-emerald-200" : "text-amber-700 bg-amber-50 border border-amber-200"
                    }`}>
                      {spec.stockQty} Bags ({spec.stockQty > 0 ? "In Stock" : "Transit Required"})
                    </span>
                  </div>

                  <div className="flex gap-2 pt-1 font-sans">
                    <button
                      onClick={() => addToCart(p.id, 50)}
                      className="flex-1 py-1.5 bg-blue-50 hover:bg-brand-accent hover:text-white border border-blue-200 text-brand-accent font-extrabold text-[10px] uppercase rounded-lg transition-all text-center flex items-center justify-center gap-1"
                    >
                      <ShoppingCart className="h-3 w-3" />
                      <span>Add (50)</span>
                    </button>
                    <button
                      onClick={() => handleCompareToggle(p.id)}
                      className={`px-3 py-1.5 border hover:bg-slate-50 text-slate-600 text-[10px] font-bold uppercase rounded-lg transition ${
                        isComparing ? "border-blue-500 bg-blue-50 text-blue-700" : "border-slate-200"
                      }`}
                    >
                      Compare
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredProducts.length === 0 && (
        <div className="p-12 text-center border border-slate-200 bg-white rounded-2xl space-y-2">
          <Package className="h-10 w-10 text-slate-400 mx-auto" />
          <p className="text-xs text-slate-500">No GoMax products match your search query filters.</p>
          <button 
            onClick={() => { setSelectedCategory("All"); setSelectedTagFit("All"); setSearchQuery(""); }}
            className="text-xs text-brand-accent font-bold underline"
          >
            Reset Catalog Search Filters
          </button>
        </div>
      )}

      {/* 4. Persistent Shopping Cart Sheet Drawer overlay */}
      {showCartPanel && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs">
          <div className="w-full max-w-md bg-white h-full p-6 space-y-6 shadow-2xl flex flex-col justify-between animate-slide-in">
            <div className="space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-brand-orange" />
                  <h3 className="text-slate-900 font-bold text-sm uppercase tracking-wide">Persistent Order Cart</h3>
                </div>
                <button 
                  onClick={() => setShowCartPanel(false)} 
                  className="p-1 text-slate-400 hover:text-slate-800 text-xs font-mono"
                >
                  ✕ Close
                </button>
              </div>

              {/* Cart List */}
              <div className="divide-y divide-slate-100 overflow-y-auto max-h-[60vh] pr-1 space-y-3">
                {Object.keys(cart).length === 0 ? (
                  <div className="p-12 text-center text-slate-400 text-xs">
                    Your ordering cart is empty. Add adhesive formulation bags to draft dispatches!
                  </div>
                ) : (
                  Object.entries(cart).map(([prodId, qty]) => {
                    const p = products.find(prod => prod.id === prodId)!;
                    if (!p) return null;
                    return (
                      <div key={prodId} className="pt-2 flex justify-between items-start gap-3">
                        <div className="min-w-0 flex-1">
                          <h4 className="text-xs font-bold text-slate-950 truncate leading-snug uppercase">{p.name}</h4>
                          <span className="text-[10px] text-slate-400 block font-mono">DLP Rate: ₹{p.DLP.toLocaleString()} per Unit | {p.SKU}</span>
                        </div>

                        <div className="flex items-center gap-2">
                          <input 
                            type="number" 
                            min="1"
                            value={qty} 
                            onChange={(e) => updateCartQty(prodId, Number(e.target.value))}
                            className="w-16 p-1.5 bg-slate-50 border border-slate-200 rounded text-center font-mono font-bold text-xs" 
                          />
                          <button 
                            onClick={() => removeFromCart(prodId)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 rounded"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Total Math & Checkout */}
            {Object.keys(cart).length > 0 && (
              <div className="border-t border-slate-100 pt-4 space-y-4">
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs text-slate-600 space-y-2">
                  <div className="flex justify-between font-mono">
                    <span>Subtotal List:</span>
                    <span className="text-slate-900 font-bold">₹{cartSubtotal.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span>Avg Standard Disc Limit:</span>
                    <span className="text-emerald-600 font-semibold">-5.00%</span>
                  </div>
                  <div className="flex justify-between font-mono">
                    <span>Est. Taxation Ratio (18% GST):</span>
                    <span className="text-slate-800">₹{Math.round(cartSubtotal * 0.95 * 0.18).toLocaleString("en-IN")}</span>
                  </div>
                  <div className="flex justify-between text-brand-accent font-bold pt-2 border-t border-slate-200">
                    <span>Estimated Total Amount:</span>
                    <span className="font-black text-sm">₹{Math.round(cartSubtotal * 0.95 * 1.18).toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={handleCheckoutCart}
                    className="flex-1 py-3 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-black uppercase rounded-xl tracking-wider shadow-md transition"
                  >
                    Post Draft & Clear Cart
                  </button>
                  <button
                    onClick={handleSaveDraft}
                    className="px-4 py-3 border border-slate-200 hover:bg-slate-50 text-slate-600 text-xs font-bold uppercase rounded-xl transition"
                  >
                    {draftSaved ? "Saved!" : "Save Draft"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Comaparing Specifications Matrix Modal Panel */}
      {showCompareModal && compareIds.length > 0 && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4">
          <div className="w-full max-w-4xl p-6 bg-white border border-slate-200 rounded-2xl space-y-5 shadow-2xl overflow-y-auto max-h-[90vh]">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div className="flex items-center gap-1.5">
                <ArrowLeftRight className="h-5 w-5 text-brand-orange" />
                <h3 className="text-slate-950 text-md font-bold uppercase tracking-tight">Specifications Comparison Matrix</h3>
              </div>
              <button 
                onClick={() => setShowCompareModal(false)}
                className="px-3 py-1 bg-slate-100 hover:bg-slate-250 border border-slate-200 rounded-lg text-xs"
              >
                Close Matrix
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {compareIds.slice(0, 3).map(id => {
                const item = products.find(p => p.id === id)!;
                const spec = PRODUCT_SPECS[id];

                return (
                  <div key={item.id} className="p-4 bg-slate-50 border border-slate-250 rounded-xl space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-[8px] font-mono bg-blue-50 text-brand-accent border border-blue-150 px-1.5 py-0.5 rounded uppercase font-bold">
                        {item.category}
                      </span>
                      <h4 className="text-slate-900 text-xs font-black uppercase leading-tight line-clamp-1">{item.name}</h4>
                      <p className="text-[9.5px] text-slate-400 font-mono">ID: {item.id}</p>
                    </div>

                    <div className="divide-y divide-slate-100 space-y-2 text-xs">
                      <div className="flex justify-between pt-2 text-slate-600">
                        <span>Pack Size:</span>
                        <span className="text-slate-800 font-mono font-bold">{spec.packSize}</span>
                      </div>
                      <div className="flex justify-between pt-2 text-slate-600">
                        <span>Franchise Rate:</span>
                        <span className="text-brand-accent font-mono font-black">₹{item.DLP.toLocaleString("en-IN")}</span>
                      </div>
                      <div className="flex justify-between pt-2 text-slate-600">
                        <span>Base Discount:</span>
                        <span className="text-slate-800 font-mono font-bold">{item.baseDiscount}% Default</span>
                      </div>
                      <div className="flex justify-between pt-2 text-slate-600">
                        <span>Tax Index:</span>
                        <span className="text-slate-800 font-mono">18% GST (CGST/SGST)</span>
                      </div>
                      <div className="flex justify-between pt-2 text-slate-600">
                        <span>Drying Time:</span>
                        <span className="text-brand-orange font-bold font-mono">{spec.dryingTime}</span>
                      </div>
                      <div className="flex flex-col pt-2 gap-1 py-1 text-slate-600">
                        <span>Key Features:</span>
                        <div className="flex flex-wrap gap-1 pt-1">
                          {spec.features.map((feat, idx) => (
                            <span key={idx} className="text-[8px] bg-white text-slate-500 px-1.5 py-0.5 rounded border border-slate-200">
                              {feat}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="pt-2">
                        <span className="text-slate-400 block text-[10px] mb-1">Estimated Coverage:</span>
                        <p className="text-slate-600 font-sans leading-relaxed text-[10.5px] p-2 bg-white rounded border border-slate-200">
                          {spec.coverage}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2">
                      <button
                        onClick={() => {
                          addToCart(item.id, 100);
                          setShowCompareModal(false);
                        }}
                        className="w-full py-2 bg-brand-orange hover:bg-brand-orange-hover text-white text-xs font-black uppercase rounded-lg shadow"
                      >
                        Add 100 Bags to Cart
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="flex justify-end pt-2">
              <button
                onClick={() => setCompareIds([])}
                className="text-xs text-rose-600 font-bold hover:underline font-mono"
              >
                Clear Matrix Selections
              </button>
            </div>
            
          </div>
        </div>
      )}

    </div>
  );
}
