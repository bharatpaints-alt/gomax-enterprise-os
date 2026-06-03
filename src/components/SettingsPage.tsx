import React, { useState } from "react";
import { 
  Settings, 
  User, 
  RotateCcw, 
  ShieldAlert, 
  Wifi, 
  WifiOff, 
  CheckCircle2,
  Percent,
  Truck,
  MapPin,
  Check,
  Plus,
  Trash2,
  Lock
} from "lucide-react";
import { UserRole } from "../types";

interface Slab {
  min: number;
  max: number;
  discountPercent: number;
}

interface SettingsPageProps {
  userRole: UserRole;
  onSwitchRole: (role: UserRole) => void;
  onResetData: () => void;
  discountSlabs: Slab[];
  setDiscountSlabs: React.Dispatch<React.SetStateAction<Slab[]>>;
  logisticsRates: Record<string, number>;
  setLogisticsRates: React.Dispatch<React.SetStateAction<Record<string, number>>>;
}

export default function SettingsPage({ 
  userRole, 
  onSwitchRole, 
  onResetData,
  discountSlabs,
  setDiscountSlabs,
  logisticsRates,
  setLogisticsRates
}: SettingsPageProps) {
  
  const [offlineMode, setOfflineMode] = useState(false);
  const [showStatusSuccess, setShowStatusSuccess] = useState("");

  // States to add new logistics region
  const [newRegionName, setNewRegionName] = useState("");
  const [newRegionRate, setNewRegionRate] = useState<number>(1.0);

  const isAdmin = userRole === "Super Admin" || userRole === "Admin";

  const triggerReset = () => {
    if (window.confirm("Are you sure you want to restore GoMax OS database variables back to defaults? All created orders, registered personnel, and support tickets will reset.")) {
      onResetData();
      setShowStatusSuccess("GoMax database entities successfully restored back to default compliance variables!");
      setTimeout(() => setShowStatusSuccess(""), 4000);
    }
  };

  const handleUpdateSlab = (index: number, val: number) => {
    const updated = [...discountSlabs];
    updated[index].discountPercent = Math.min(100, Math.max(0, val));
    setDiscountSlabs(updated);
  };

  const handleUpdateLogistics = (region: string, rate: number) => {
    setLogisticsRates(prev => ({
      ...prev,
      [region]: Math.max(0, rate)
    }));
  };

  const handleAddRegion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRegionName.trim()) return;
    setLogisticsRates(prev => ({
      ...prev,
      [newRegionName]: newRegionRate
    }));
    setNewRegionName("");
    setNewRegionRate(1.0);
    setShowStatusSuccess(`Successfully configured new logistics rate for ${newRegionName}!`);
    setTimeout(() => setShowStatusSuccess(""), 3000);
  };

  const handleRemoveRegion = (region: string) => {
    setLogisticsRates(prev => {
      const copy = { ...prev };
      delete copy[region];
      return copy;
    });
  };

  const handleSaveParameters = (e: React.FormEvent) => {
    e.preventDefault();
    setShowStatusSuccess("Operational accounting variables and slab rates saved successfully!");
    setTimeout(() => setShowStatusSuccess(""), 4000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans max-w-6xl mx-auto">
      
      {/* 1. Settings Header */}
      <div className="p-6 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax System Preferences Customization
          </span>
          <h2 className="text-sm font-black text-slate-900 mt-2 uppercase tracking-wide">System Settings & Regulation center</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed text-slate-505">
            Configure dynamic baseline bill-value discount slabs, toggle regional freight factors, map custom transport circles, and flush local cache.
          </p>
        </div>

        <div className="flex gap-2">
          <div className={`px-4 py-2 rounded-xl text-[10.5px] font-mono font-bold flex items-center gap-1.5 border ${
            offlineMode 
              ? "bg-amber-50 border-amber-200 text-amber-800" 
              : "bg-emerald-50 border-emerald-250 text-emerald-800 animate-pulse"
          }`}>
            {offlineMode ? <WifiOff className="h-4 w-4 text-amber-600" /> : <Wifi className="h-4 w-4 text-emerald-600" />}
            <span>{offlineMode ? "OFFLINE CACHE ACTIVE" : "SECURE SERVER LIVE"}</span>
          </div>
        </div>
      </div>

      {showStatusSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold rounded-xl flex items-center gap-2 select-none animate-pulse">
          <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-600" />
          <span>✓ {showStatusSuccess}</span>
        </div>
      )}

      {/* 2. Double columns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start font-sans text-xs">
        
        {/* Left Side: Parameters constant formulary */}
        <div className="space-y-6">
          
          {/* Discount Slabs Form Card */}
          <form onSubmit={handleSaveParameters} className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2 select-none">
              <span className="flex items-center gap-1.5 font-mono">
                <Percent className="h-4.5 w-4.5 text-blue-600 font-bold" />
                <span>Bill Value Dependent Discount Slabs</span>
              </span>
              <span className="text-[9.5px] bg-slate-50 border px-2 py-0.5 rounded font-mono text-slate-500 lowercase">Admin editable</span>
            </h3>

            {!isAdmin && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-[10.5px] font-medium leading-relaxed flex items-start gap-1.5">
                <Lock className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Read-Only: Slab updates are restricted to Super Admins. Swap roles on the sandbox block to unlock editing.</span>
              </div>
            )}

            <p className="text-[10.5px] text-slate-500 font-sans leading-normal leading-relaxed">
              Based on the total DLP value of the multi-SKU invoice builder rows, GoMax applies base cash discount percentages automatically:
            </p>

            <div className="space-y-3 pt-1">
              {discountSlabs.map((slab, i) => (
                <div key={i} className="flex items-center gap-3 bg-slate-50/50 hover:bg-slate-50 border border-slate-200 rounded-xl p-3 transition">
                  <div className="flex-1">
                    <span className="text-[10px] font-mono text-slate-400 font-bold uppercase block">Condition Limit Range</span>
                    <span className="text-xs font-extrabold text-slate-800 block mt-0.5">
                      {slab.max >= 9999999 ? `₹${slab.min.toLocaleString()} and above` : `₹${slab.min.toLocaleString()} to ₹${slab.max.toLocaleString()}`}
                    </span>
                  </div>
                  
                  <div className="w-24 shrink-0">
                    <label className="block text-[8.5px] font-mono font-bold uppercase tracking-wider text-slate-400 mb-0.5 text-right">Discount %</label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        disabled={!isAdmin}
                        value={slab.discountPercent}
                        onChange={(e) => handleUpdateSlab(i, Number(e.target.value))}
                        className="w-full text-right py-1 px-2.5 font-mono font-black text-xs text-blue-800 border border-slate-205 rounded-lg bg-white disabled:bg-slate-100 disabled:text-slate-500 focus:outline-none focus:border-blue-600"
                      />
                      <span className="absolute right-1 top-1.5 text-[10px] pointer-events-none text-slate-400 font-bold">%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={!isAdmin}
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl transition shadow-sm shadow-blue-100 flex items-center justify-center gap-1.5"
            >
              <Check className="h-4 w-4 stroke-[2.5px]" />
              <span>Save Valuation Slabs</span>
            </button>
          </form>

          {/* Logistics Rates config card */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center justify-between border-b border-slate-100 pb-2 select-none">
              <span className="flex items-center gap-1.5 font-mono">
                <Truck className="h-4.5 w-4.5 text-orange-600" />
                <span>Location-Wise Logistics Rate Per Kg</span>
              </span>
              <span className="text-[9.5px] bg-slate-50 border px-2 py-0.5 rounded font-mono text-slate-500 lowercase">Circular freight</span>
            </h3>

            <p className="text-[10.5px] text-slate-500 font-sans leading-relaxed leading-normal">
              Formula: <code className="bg-slate-50 border px-1 py-0.5 rounded text-orange-600 font-bold font-mono">Logistic Charge = Volume (Total Kg) * Rate/Kg</code>. Defined below per circles:
            </p>

            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {Object.entries(logisticsRates).map(([region, rate]) => (
                <div key={region} className="flex justify-between items-center bg-slate-50 hover:bg-slate-100/50 p-2.5 rounded-xl border border-slate-150 transition select-none">
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-orange-550 shrink-0" />
                    <span className="font-bold text-slate-800">{region}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="relative w-20">
                      <input
                        type="number"
                        step="0.1"
                        min="0"
                        disabled={!isAdmin}
                        value={rate}
                        onChange={(e) => handleUpdateLogistics(region, Number(e.target.value))}
                        className="w-full text-right py-1 px-5 border border-slate-200 font-mono font-bold bg-white disabled:bg-slate-100 rounded-lg text-xs"
                      />
                      <span className="absolute left-1.5 top-1.5 text-[9px] font-bold text-slate-400">₹</span>
                    </div>

                    {isAdmin && (
                      <button
                        onClick={() => handleRemoveRegion(region)}
                        className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded"
                        title="Remove circle"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {isAdmin && (
              <form onSubmit={handleAddRegion} className="pt-2 flex gap-2">
                <input
                  type="text"
                  placeholder="New Circle Name (e.g. Punjab, Delhi)"
                  value={newRegionName}
                  onChange={(e) => setNewRegionName(e.target.value)}
                  className="flex-1 p-2 border border-slate-200 font-medium rounded-lg text-xs focus:outline-none focus:border-orange-500 focus:bg-white"
                  required
                />
                <input
                  type="number"
                  step="0.05"
                  min="0"
                  value={newRegionRate}
                  onChange={(e) => setNewRegionRate(Number(e.target.value))}
                  className="w-16 p-2 border border-slate-200 font-bold font-mono rounded-lg text-xs"
                  required
                />
                <button
                  type="submit"
                  className="p-2 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-lg transition"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </form>
            )}

          </div>

        </div>

        {/* Right Side: Demo Profiles & System controls */}
        <div className="space-y-6 select-none">
          
          {/* Switch Roles demo guide */}
          <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
            <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 border-b border-slate-100 pb-2 select-none font-mono">
              <User className="h-4.5 w-4.5 text-blue-600" />
              <span>Identity Profile Sandbox Swapper</span>
            </h3>

            <p className="text-slate-500 leading-relaxed text-[11px] font-sans font-medium select-none text-slate-505">
              Toggle authentication roles instantly below to check corresponding dealer accounting screens, TSM itineraries and GPS visit trackers, or Super Admin config controllers.
            </p>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-2.5 pt-1 uppercase text-[9.5px] font-bold select-none">
              {[
                "Super Admin",
                "Admin",
                "Sales Manager",
                "TSM",
                "Dealer"
              ].map(role => (
                <button
                  key={role}
                  type="button"
                  onClick={() => {
                    onSwitchRole(role as UserRole);
                    setShowStatusSuccess(`Successfully swapped login session to ${role}! Checking customized regional segments.`);
                    setTimeout(() => setShowStatusSuccess(""), 4000);
                  }}
                  className={`p-3 border rounded-xl transition text-center tracking-normal ${
                    userRole === role 
                      ? "bg-blue-600 text-white font-black border-blue-600 shadow-md shadow-blue-100 animate-pulse" 
                      : "bg-slate-50 border-slate-201 text-slate-500 hover:border-slate-300 hover:bg-slate-100/50"
                  }`}
                >
                  {role}
                </button>
              ))}
            </div>
          </div>

          {/* Destructive Options Reset cache */}
          <div className="p-5 bg-rose-50/20 border border-rose-250 rounded-2xl space-y-4 shadow-xs select-none">
            <h3 className="text-rose-800 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 pb-2 border-b border-rose-100 font-mono">
              <ShieldAlert className="h-4.5 w-4.5 text-rose-650 animate-bounce" />
              <span>Destructive Operations Room</span>
            </h3>

            <p className="text-rose-700 leading-relaxed text-[11px] font-medium font-sans">
              Perform complete flush of active simulation instances. Clears custom configured orders, route trackers, and resets all base product weights and regional parameters.
            </p>

            <button
              type="button"
              onClick={triggerReset}
              className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-[10.5px] uppercase font-extrabold tracking-wider rounded-xl transition flex items-center justify-center gap-2 shadow-sm shadow-rose-100"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Restore Sandbox Initial Cache</span>
            </button>
          </div>

        </div>

      </div>

    </div>
  );
}
