import React, { useState } from "react";
import { Navigation, Compass, AlertOctagon, Route } from "lucide-react";
import { Employee, Dealer, GPSVisit } from "../types";

interface GpsTrackerViewProps {
  employees: Employee[];
  dealers: Dealer[];
}

export default function GpsTrackerView({ employees }: GpsTrackerViewProps) {
  const [selectedEmpId, setSelectedEmpId] = useState("EMP01");
  const [activeVisits, setActiveVisits] = useState<GPSVisit[]>([
    {
      id: "V-101",
      employeeId: "EMP01",
      employeeName: "Aryan Sharma",
      dealerId: "D01",
      dealerName: "Gupta Paints & Co.",
      checkInTime: "11:04 AM",
      checkOutTime: "12:15 PM",
      status: "Completed",
      distanceTravelled: 3.4,
      visitTime: "71 Mins",
      remarks: "Collected ₹4.5L RTGS remittance on ledger."
    },
    {
      id: "V-102",
      employeeId: "EMP01",
      employeeName: "Aryan Sharma",
      dealerId: "D04",
      dealerName: "Brahmaputra Decorators",
      checkInTime: "04:12 PM",
      status: "Ongoing",
      distanceTravelled: 8.9,
      visitTime: "Active",
      remarks: "Reviewing moisture audit sample claims."
    }
  ]);

  const [onboardCheckIn, setOnboardCheckIn] = useState(false);
  const [mileageCount, setMileageCount] = useState(12.3);

  const activeEmployee = employees.find(e => e.id === selectedEmpId) || employees[0];

  const handleToggleCheckIn = () => {
    if (!onboardCheckIn) {
      setOnboardCheckIn(true);
      setMileageCount(prev => prev + 1.2);
      const newVisit: GPSVisit = {
        id: `V-${Date.now()}`,
        employeeId: activeEmployee.id,
        employeeName: activeEmployee.name,
        dealerId: "D03",
        dealerName: "Kamakhya Traders",
        checkInTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "Ongoing",
        distanceTravelled: 1.2,
        visitTime: "Ongoing",
        remarks: "Auto check-in coordinates verified."
      };
      setActiveVisits([newVisit, ...activeVisits]);
    } else {
      setOnboardCheckIn(false);
      setActiveVisits(prev => prev.map((v, i) => i === 0 ? {
        ...v,
        checkOutTime: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        status: "Completed",
        visitTime: "2 mins (Demo completion)"
      } : v));
    }
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Selecting representative */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-white p-5 border border-slate-205 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-2 select-none">
            <Route className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            GPS Field Route & Check-in Tracker
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Verify real-time geofenced attendance coordinates, track travel logs, and analyze sales representative route milestones.
          </p>
        </div>

        <div>
          <select
            value={selectedEmpId}
            onChange={(e) => setSelectedEmpId(e.target.value)}
            className="w-full md:w-64 p-3 text-xs rounded-xl border border-slate-205 bg-slate-50 text-slate-800 font-bold focus:outline-none focus:border-blue-500 focus:bg-white transition"
          >
            {employees.map(emp => (
              <option key={emp.id} value={emp.id}>{emp.name} ({emp.designation})</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        
        {/* Tracker widgets (5 cols) */}
        <div className="md:col-span-12 lg:col-span-5 space-y-6">
          
          <div className="bg-white border border-slate-200 rounded-2xl p-5 space-y-4 shadow-sm">
            <h3 className="text-xs font-black text-slate-800 uppercase tracking-wider border-b border-slate-100 pb-2.5 select-none">Agent Telemetry</h3>
            
            <div className="space-y-3.5">
              <div className="flex items-center gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div className="h-8.5 w-8.5 rounded-xl bg-blue-50 border border-blue-200 flex items-center justify-center font-mono font-bold text-xs text-blue-700 shrink-0">
                  {activeEmployee.name?.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-900 leading-normal">{activeEmployee.name}</h4>
                  <p className="text-[10px] text-slate-500 font-medium">{activeEmployee.designation} • {activeEmployee.territory}</p>
                </div>
              </div>

              {/* GPS coordinates geofenced stats */}
              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[8.5px] font-sans text-slate-450 uppercase block font-bold">Assigned Outlets</span>
                  <span className="font-extrabold text-slate-800 block mt-0.5">{activeEmployee.assignedDealerIds?.length || 3} locations</span>
                </div>
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                  <span className="text-[8.5px] font-sans text-slate-450 uppercase block font-bold">Mileage odometer</span>
                  <span className="font-extrabold text-slate-800 block mt-0.5">{mileageCount.toFixed(1)} km</span>
                </div>
              </div>

              {/* Check-in/check-out active button */}
              <button
                type="button"
                onClick={handleToggleCheckIn}
                className={`w-full py-3.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 transition-all shadow-sm ${
                  onboardCheckIn 
                    ? "bg-rose-600 hover:bg-rose-700 text-white shadow-rose-100" 
                    : "bg-blue-600 hover:bg-blue-700 text-white shadow-blue-100"
                }`}
              >
                {onboardCheckIn ? (
                  <>
                    <Compass className="h-4 w-4 animate-spin" />
                    <span>Cancel Check In</span>
                  </>
                ) : (
                  <>
                    <Navigation className="h-4 w-4" />
                    <span>Record Route Check In</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Missed Visit warnings */}
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4.5 space-y-2 flex items-start gap-3">
            <AlertOctagon className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-[10px] uppercase tracking-wider font-extrabold text-rose-800">Geofence Out Of Bound Alert</h4>
              <p className="text-[10px] text-rose-700 leading-relaxed font-sans font-medium">
                Schedules for <b>Royal Building Hardware</b> was missed or bypassed by over 120 minutes of target check-in window. System route compiled as missed.
              </p>
            </div>
          </div>

        </div>

        {/* Static Map Canvas placeholder (7 cols) */}
        <div className="md:col-span-12 lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 flex flex-col h-[400px] shadow-sm">
          
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5 mb-4 shrink-0 select-none">
            <div className="flex items-center gap-2">
              <Navigation className="h-4.5 w-4.5 text-blue-600" />
              <h4 className="text-xs font-black uppercase tracking-wide text-slate-800">Geofence Coordinate Canvas</h4>
            </div>
            <span className="text-[8px] font-mono font-bold uppercase text-slate-400 tracking-wider bg-slate-50 border border-slate-200 px-2 py-0.5 rounded-lg">
              GPS SATELLITES ACTIVE
            </span>
          </div>

          {/* Canvas Placeholder Mock map vector */}
          <div className="flex-1 bg-slate-50 rounded-xl border border-slate-202 relative overflow-hidden flex items-center justify-center p-4">
            {/* SVG Background Map Drawing Grid */}
            <svg className="absolute inset-0 w-full h-full opacity-30 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
              <defs>
                <pattern id="light-grid" width="30" height="30" patternUnits="userSpaceOnUse">
                  <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#cbd5e1" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="100%" height="100%" fill="url(#light-grid)" />
              {/* Fake Roads */}
              <path d="M 0 100 Q 200 150 400 50 T 800 200" fill="none" stroke="#94a3b8" strokeWidth="3" />
              <path d="M 100 0 L 250 400" fill="none" stroke="#94a3b8" strokeWidth="2.5" />
              <path d="M 0 320 Q 250 210 800 350" fill="none" stroke="#94a3b8" strokeWidth="3" />
            </svg>

            {/* Simulated Pins */}
            <div className="absolute top-[40%] left-[25%] flex flex-col items-center">
              <div className="h-3 w-3 rounded-full bg-emerald-600 border-2 border-white animate-pulse shadow-sm" />
              <span className="bg-white border border-slate-200 px-1.5 py-0.5 text-[8.5px] rounded-lg font-mono font-bold mt-1 shadow-xs text-slate-705">
                Gupta Paints (Verified)
              </span>
            </div>

            <div className="absolute top-[25%] left-[60%] flex flex-col items-center">
              <div className="h-3.5 w-3.5 rounded-full bg-rose-600 border-2 border-white animate-bounce shadow-sm" />
              <span className="bg-rose-50 border border-rose-200 text-rose-700 px-1.5 py-0.5 text-[8px] rounded-lg font-mono font-bold mt-1 shadow-xs">
                Royal Goods (MISSED)
              </span>
            </div>

            <div className="absolute top-[70%] left-[50%] flex flex-col items-center">
              <div className="h-4 w-4 rounded-full bg-blue-600 border-2 border-white flex items-center justify-center animate-ping text-[8px] text-white">
                📍
              </div>
              <span className="bg-blue-600 text-white font-extrabold px-2 py-0.5 text-[8px] rounded-lg shadow-sm mt-1 uppercase tracking-wider font-mono">
                TSM: {activeEmployee.name}
              </span>
            </div>

            {/* Live routing control bar */}
            <div className="absolute bottom-4 left-4 right-4 bg-white/95 border border-slate-200 rounded-xl p-3 flex justify-between items-center text-[10px] shadow-sm select-none">
              <div>
                <span className="text-slate-400 font-bold uppercase mr-1">Active Route:</span>
                <span className="font-extrabold text-slate-805 uppercase">{activeEmployee.territory}</span>
              </div>
              <div className="font-mono font-bold text-blue-700">
                LAT: 26.14° N • LON: 91.73° E
              </div>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
