import React, { useState } from "react";
import { 
  Truck, 
  MapPin, 
  Phone, 
  Clock, 
  Calendar, 
  CheckCircle, 
  Download, 
  ArrowRight, 
  Layers, 
  Sparkles,
  RefreshCw
} from "lucide-react";

interface DispatchRecord {
  id: string;
  courierCompany: string;
  lrNumber: string;
  trackingNumber: string;
  vehicleNumber: string;
  driverName: string;
  driverMobile: string;
  dispatchDate: string;
  expectedDelivery: string;
  currentLocation: string;
  lastUpdated: string;
  stage: "Placed" | "Packed" | "Dispatched" | "In Transit" | "Delivered";
  dealerName: string;
  destination: string;
}

export default function DeliveryTracking() {
  const [dispatches, setDispatches] = useState<DispatchRecord[]>([
    {
      id: "DSP-001",
      courierCompany: "Gati Cargo Logi",
      lrNumber: "LRN-9908122",
      trackingNumber: "GT-77291039",
      vehicleNumber: "AS-01-HC-4501",
      driverName: "Ram Singh Chandel",
      driverMobile: "+91 91102 33451",
      dispatchDate: "2026-05-26",
      expectedDelivery: "2026-05-29",
      currentLocation: "Nagaon Bypass Toll Depot",
      lastUpdated: "10 mins ago",
      stage: "In Transit",
      dealerName: "Gupta Paints & Co.",
      destination: "Guwahati Centre"
    },
    {
      id: "DSP-002",
      courierCompany: "V-Trans Logistics",
      lrNumber: "LRN-5561023",
      trackingNumber: "VT-8819052",
      vehicleNumber: "ML-05-K-7711",
      driverName: "Pradeep Thapa",
      driverMobile: "+91 88912 00492",
      dispatchDate: "2026-05-25",
      expectedDelivery: "2026-05-27",
      currentLocation: "Shillong Industrial Area Main Gate",
      lastUpdated: "Just now",
      stage: "Delivered",
      dealerName: "Royal Building Hardware",
      destination: "Shillong Expressway"
    },
    {
      id: "DSP-003",
      courierCompany: "Safexpress Cargo",
      lrNumber: "LRN-6612044",
      trackingNumber: "SX-1142981",
      vehicleNumber: "AS-12-G-9902",
      driverName: "Manoj Senapati",
      driverMobile: "+91 94350 11200",
      dispatchDate: "2026-05-27",
      expectedDelivery: "2026-05-31",
      currentLocation: "Guwahati North Transit Depot",
      lastUpdated: "1 hour ago",
      stage: "Dispatched",
      dealerName: "Brahmaputra Decorators",
      destination: "Jorhat Ring Road"
    }
  ]);

  const [selectedDispatchId, setSelectedDispatchId] = useState<string>("DSP-001");
  const activeDispatch = dispatches.find(d => d.id === selectedDispatchId) || dispatches[0];

  // Handler to trigger simulated geolocation ping refresh
  const [isRefreshing, setIsRefreshing] = useState(false);
  const handleRefreshLocation = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setDispatches(prev => prev.map(d => {
        if (d.id === activeDispatch.id) {
          return {
            ...d,
            lastUpdated: "Just now",
            currentLocation: d.stage === "In Transit" ? "Guwahati Highway Ring Road (Kms 12)" : d.currentLocation
          };
        }
        return d;
      }));
      setIsRefreshing(false);
    }, 1200);
  };

  const stagesList = ["Placed", "Packed", "Dispatched", "In Transit", "Delivered"];
  const getStageIndex = (stageString: string) => stagesList.indexOf(stageString);

  return (
    <div className="space-y-6 text-[#0f172a] font-sans">
      
      {/* Upper header */}
      <div className="bg-white border border-slate-200 p-6 rounded-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-mono font-black text-brand-orange bg-orange-50 border border-orange-200 px-2.5 py-0.5 rounded tracking-widest">
            Dispatch Track System
          </span>
          <h2 className="text-xl font-bold text-slate-900 mt-1.5">Consignment Delivery Tracking Desk</h2>
          <p className="text-xs text-slate-500 mt-0.5">Automated LR checksheets, vehicle telemetry metrics, and dispatch stage progression.</p>
        </div>

        <button 
          onClick={handleRefreshLocation}
          className="bg-brand-accent hover:bg-brand-accent-hover text-white text-xs font-semibold px-4 py-2 rounded-lg flex items-center gap-1.5 transition active:scale-95"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
          <span>Sync GPS Tracking</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left hand Dispatches selector list */}
        <div className="lg:col-span-4 space-y-3">
          <h3 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Consignments Feed</h3>
          
          <div className="space-y-2 max-h-[500px] overflow-y-auto">
            {dispatches.map(disp => {
              const isActive = disp.id === selectedDispatchId;
              return (
                <div 
                  key={disp.id}
                  onClick={() => setSelectedDispatchId(disp.id)}
                  className={`p-4 rounded-xl border transition-all cursor-pointer text-left ${
                    isActive 
                      ? 'bg-white border-brand-accent shadow-md translate-x-1' 
                      : 'bg-white border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-black">{disp.id}</span>
                    <span className={`px-2 py-0.5 text-[8.5px] rounded-full font-bold uppercase ${
                      disp.stage === 'Delivered' 
                        ? 'bg-emerald-100 text-emerald-800' 
                        : 'bg-amber-100 text-amber-800'
                    }`}>
                      {disp.stage}
                    </span>
                  </div>

                  <h4 className="text-xs font-bold text-slate-800 mt-2">{disp.dealerName}</h4>
                  <p className="text-[10.5px] text-slate-500 truncate mt-0.5">LR: {disp.lrNumber} ({disp.courierCompany})</p>
                  
                  <div className="flex items-center gap-1 text-[10px] text-slate-400 mt-2 font-mono">
                    <MapPin className="h-3 w-3 text-brand-orange" />
                    <span>{disp.currentLocation}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right hand Active consignment details */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Active Card Container */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6">
            
            {/* Upper Consignment Identity */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-4 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono text-slate-400 block uppercase">Consignment Partner Inward</span>
                <h3 className="text-md font-extrabold text-slate-900 mt-0.5">{activeDispatch.dealerName}</h3>
                <p className="text-xs text-slate-500">Destination Store Point: Assam Region ({activeDispatch.destination})</p>
              </div>

              <div className="text-left md:text-right text-xs">
                <span className="text-slate-400 block uppercase font-mono text-[9px]">Courier LR Reference</span>
                <span className="font-bold text-slate-800 text-sm block font-mono">{activeDispatch.lrNumber}</span>
                <span className="text-[10px] text-slate-400 block">{activeDispatch.courierCompany}</span>
              </div>
            </div>

            {/* Stages Timeline Progression */}
            <div className="space-y-4">
              <h4 className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400">Shipping Journey Line</h4>
              
              <div className="relative flex justify-between items-center text-center">
                
                {/* Connecting Line Track */}
                <div className="absolute left-6 right-6 top-5 h-1 bg-slate-200 -z-0">
                  <div 
                    className="bg-brand-accent h-full transition-all duration-500"
                    style={{ width: `${(getStageIndex(activeDispatch.stage) / 4) * 100}%` }}
                  />
                </div>

                {stagesList.map((stg, index) => {
                  const isPassed = getStageIndex(activeDispatch.stage) >= index;
                  const isCurrent = activeDispatch.stage === stg;

                  return (
                    <div key={stg} className="relative z-10 flex flex-col items-center">
                      <div className={`h-10 w-10 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all ${
                        isCurrent 
                          ? 'bg-brand-accent border-brand-accent text-white shadow-lg' 
                          : isPassed 
                          ? 'bg-blue-50 border-brand-accent text-brand-accent' 
                          : 'bg-slate-50 border-slate-200 text-slate-400'
                      }`}>
                        {isPassed && !isCurrent ? (
                          <CheckCircle className="h-5 w-5" />
                        ) : (
                          <span>0{index + 1}</span>
                        )}
                      </div>
                      <span className={`text-[10.5px] mt-2 font-semibold ${
                        isCurrent ? 'text-brand-accent font-extrabold' : 'text-slate-500'
                      }`}>
                        {stg}
                      </span>
                    </div>
                  );
                })}

              </div>
            </div>

            {/* Dispatch details grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Vehicle Code</span>
                <span className="font-bold text-slate-800 font-mono text-sm">{activeDispatch.vehicleNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Track Number</span>
                <span className="font-bold text-slate-800 font-mono text-sm">{activeDispatch.trackingNumber}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Driver Name</span>
                <span className="font-bold text-slate-800 font-sans block mt-0.5">{activeDispatch.driverName}</span>
              </div>
              <div>
                <span className="text-slate-400 block font-mono text-[9px] uppercase">Telemetry Contact</span>
                <a 
                  href={`tel:${activeDispatch.driverMobile}`}
                  className="font-bold text-brand-accent hover:underline flex items-center gap-1 mt-0.5 font-mono"
                >
                  <Phone className="h-3 w-3" />
                  <span>{activeDispatch.driverMobile}</span>
                </a>
              </div>
            </div>

            {/* Simulated Live Tracking Map Placeholder */}
            <div className="space-y-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-400 font-mono text-[10px] uppercase">Live Geolocation Core</span>
                <span className="text-slate-500 font-mono text-[10px]">Updated: {activeDispatch.lastUpdated}</span>
              </div>

              <div className="h-52 bg-slate-100 rounded-xl relative overflow-hidden border border-slate-200 select-none">
                
                {/* Simulated Map Visual representation */}
                <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#2563eb_1px,transparent_1px)] [background-size:16px_16px]" />
                
                <div className="absolute left-1/3 top-1/2 -translate-y-1/2 p-2.5 bg-brand-accent/10 border border-brand-accent rounded-lg flex items-center gap-2 max-w-sm text-[10.5px]">
                  <Truck className="h-4 w-4 text-brand-accent animate-bounce" />
                  <div>
                    <span className="font-bold text-slate-800 block">AS-01-HC-4501 (In Transit)</span>
                    <span className="text-[9.5px] text-slate-500 font-mono block">Speed: 45 Kmph • Loc: Nagaon Toll</span>
                  </div>
                </div>

                <div className="absolute right-4 bottom-4 p-2 bg-white/90 border border-slate-200 rounded text-[9.5px] font-mono text-slate-500 shadow">
                  Google Maps API Ready Placeholder
                </div>
              </div>
            </div>

          </div>

        </div>

      </div>

    </div>
  );
}
