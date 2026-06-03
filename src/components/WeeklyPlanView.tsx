import React, { useState } from "react";
import { CalendarRange, Plus, CheckCircle, Trash, ClipboardList, Sparkles } from "lucide-react";
import { Dealer, Employee, WeeklyPlan } from "../types";

interface WeeklyPlanProps {
  dealers: Dealer[];
  employees: Employee[];
  activeEmployeeId: string;
  onAddWeeklyPlan: (plan: Omit<WeeklyPlan, "id">) => void;
}

export default function WeeklyPlanView({ dealers, employees, activeEmployeeId, onAddWeeklyPlan }: WeeklyPlanProps) {
  const currentEmployee = employees.find(e => e.id === activeEmployeeId) || employees[0];
  
  const [weekRange, setWeekRange] = useState("Week of May 24 - May 31, 2026");
  const [objectivesInput, setObjectivesInput] = useState("");
  const [objectives, setObjectives] = useState<string[]>([
    "Enlist at least 2 key builders for premium Gold Tile Adhesive C1TE testing.",
    "Resolve outstanding payments in Shillong Expressway circle for Gupta Paints.",
    "Reconcile bulk putty return statements."
  ]);

  const [plannedVisits, setPlannedVisits] = useState<Array<{
    day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
    dealerId: string;
    purpose: string;
  }>>([
    { day: "Monday", dealerId: "D01", purpose: "Outstanding payment check and scheme slab audits" },
    { day: "Wednesday", dealerId: "D02", purpose: "Resolve critical 90+ days receivable bucket" },
    { day: "Thursday", dealerId: "D04", purpose: "Pitch new Acrylic Undercoat Primer formulation" }
  ]);

  const [currentDay, setCurrentDay] = useState<"Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday">("Monday");
  const [currentDealerId, setCurrentDealerId] = useState("");
  const [currentPurpose, setCurrentPurpose] = useState("");

  const [notification, setNotification] = useState("");

  const handleAddObjective = (e: React.FormEvent) => {
    e.preventDefault();
    if (objectivesInput.trim()) {
      setObjectives([...objectives, objectivesInput.trim()]);
      setObjectivesInput("");
    }
  };

  const handleRemoveObjective = (idx: number) => {
    setObjectives(objectives.filter((_, i) => i !== idx));
  };

  const handleAddVisit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentDealerId || !currentPurpose.trim()) {
      alert("Please select a Dealer and define visit purpose.");
      return;
    }
    setPlannedVisits([
      ...plannedVisits,
      { day: currentDay, dealerId: currentDealerId, purpose: currentPurpose.trim() }
    ]);
    setCurrentPurpose("");
  };

  const handleRemoveVisit = (idx: number) => {
    setPlannedVisits(plannedVisits.filter((_, i) => i !== idx));
  };

  const handleFormSubmit = () => {
    if (plannedVisits.length === 0) {
      alert("Please add at least one planned dealer visit before submitting.");
      return;
    }

    onAddWeeklyPlan({
      employeeId: currentEmployee?.id || "EMP01",
      weekRange,
      status: "Approved",
      objectives,
      plannedVisits
    });

    setNotification("Weekly plan approved and daily task list generated automatically inside Daily Tasks view!");
    setPlannedVisits([]);
    setObjectives([]);
    setTimeout(() => setNotification(""), 6000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans animate-fade-in">
      
      {/* 1. Header Card */}
      <div className="bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
        <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-2">
          <CalendarRange className="h-4.5 w-4.5 text-blue-600 shrink-0" />
          GoMax Field Weekly Visit Architect
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-medium">
          Formulate weekly business goals and route itineraries. Approved schedules automatically generate daily task dispatches.
        </p>
      </div>

      {notification && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2.5 animate-fade-in shadow-xs select-none">
          <Sparkles className="h-4 w-4 shrink-0 text-emerald-600" />
          <span>{notification}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* A. PLAN DESIGNER (6 cols) */}
        <div className="lg:col-span-6 space-y-6">
          
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider border-b border-slate-100 pb-2 text-slate-900">Target Week Scheduling</h3>
            <div className="space-y-1">
              <label className="block text-[9px] uppercase font-mono tracking-wider font-extrabold text-slate-450 mb-1">Select Target Plan Week</label>
              <input
                type="text"
                value={weekRange}
                onChange={(e) => setWeekRange(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-medium focus:outline-none focus:bg-white focus:border-blue-500"
              />
            </div>

            {/* Core Objectives */}
            <div className="space-y-3 pt-2">
              <label className="block text-[9px] uppercase font-mono tracking-wider font-extrabold text-slate-450">Core Weekly Objectives</label>
              <form onSubmit={handleAddObjective} className="flex gap-2">
                <input
                  type="text"
                  placeholder="e.g. Inspect GoMax Gold stock density..."
                  value={objectivesInput}
                  onChange={(e) => setObjectivesInput(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-850 font-medium focus:outline-none focus:bg-white focus:border-blue-500"
                />
                <button
                  type="submit"
                  className="px-4 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-extrabold text-xs uppercase shadow-xs transition"
                >
                  Add
                </button>
              </form>

              {/* List objectives */}
              <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                {objectives.length === 0 ? (
                  <p className="text-[10px] text-slate-400 italic">No active targets defined.</p>
                ) : (
                  objectives.map((obj, i) => (
                    <div key={i} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-[11px] font-medium leading-relaxed gap-2.5">
                      <span className="text-slate-700">• {obj}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveObjective(i)}
                        className="text-rose-600 hover:text-rose-800 font-extrabold text-[9px] tracking-wide uppercase"
                      >
                        Remove
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>

          {/* Builder Itinerary Visit Blocks */}
          <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-xs font-black uppercase tracking-wider border-b border-slate-100 pb-2 text-slate-900">Itinerary Route Architect</h3>
            
            <form onSubmit={handleAddVisit} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                
                {/* Day selector */}
                <div className="space-y-1">
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-450 font-extrabold">Target Day</label>
                  <select
                    value={currentDay}
                    onChange={(e) => setCurrentDay(e.target.value as any)}
                    className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                  >
                    <option value="Monday">Monday</option>
                    <option value="Tuesday">Tuesday</option>
                    <option value="Wednesday">Wednesday</option>
                    <option value="Thursday">Thursday</option>
                    <option value="Friday">Friday</option>
                    <option value="Saturday">Saturday</option>
                    <option value="Sunday">Sunday</option>
                  </select>
                </div>

                {/* Dealer Select */}
                <div className="space-y-1">
                  <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-450 font-extrabold">Target Account Dealer</label>
                  <select
                    value={currentDealerId}
                    onChange={(e) => setCurrentDealerId(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                    required
                  >
                    <option value="">-- Choose Account --</option>
                    {dealers.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>

              </div>

              {/* Purpose text */}
              <div className="space-y-1">
                <label className="block text-[9px] uppercase font-mono tracking-wider text-slate-450 font-extrabold">Route objective purpose details</label>
                <input
                  type="text"
                  placeholder="e.g. Inspect moisture-damaged bag samples directly..."
                  value={currentPurpose}
                  onChange={(e) => setCurrentPurpose(e.target.value)}
                  className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-850 font-medium focus:outline-none focus:bg-white focus:border-blue-500 transition"
                  required
                />
              </div>

              <div className="flex justify-end pt-1">
                <button
                  type="submit"
                  className="px-4 py-2 bg-slate-50 border border-slate-200 hover:bg-slate-100 text-slate-700 hover:text-slate-900 rounded-xl text-[10px] font-extrabold uppercase tracking-wide flex items-center gap-1.5 transition select-none"
                >
                  <Plus className="h-3.5 w-3.5 text-blue-600" />
                  <span>Pin Route Visit</span>
                </button>
              </div>
            </form>
          </div>

        </div>

        {/* B. ITINERARY PREVIEW (6 cols) */}
        <div className="lg:col-span-6 space-y-6 bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
            <h3 className="text-xs font-black uppercase tracking-wider text-slate-900">Weekly Visit Schedule Preview</h3>
            <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 text-[9px] font-extrabold tracking-wider rounded-xl uppercase">
              {plannedVisits.length} Visits Scheduled
            </span>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {plannedVisits.length === 0 ? (
              <div className="p-8 text-center italic text-slate-400 text-xs font-medium bg-slate-50 border border-slate-100 rounded-xl">No active visits appended to this weekly segment.</div>
            ) : (
              plannedVisits.map((v, idx) => {
                const dl = dealers.find(d => d.id === v.dealerId);
                return (
                  <div key={idx} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 relative group text-xs text-left shadow-2xs">
                    <button
                      type="button"
                      onClick={() => handleRemoveVisit(idx)}
                      className="absolute right-3.5 top-3 text-rose-605 hover:text-rose-800 font-bold font-sans text-[9px] uppercase tracking-wide"
                    >
                      Delete
                    </button>
                    <div className="space-y-1.5">
                      <span className="px-2 py-0.5 rounded-lg bg-blue-50 border border-blue-200 text-blue-750 text-[8px] font-extrabold uppercase tracking-wide">{v.day}</span>
                      <h4 className="font-extrabold text-slate-900 pt-1 leading-tight">{dl?.name || "Dealer Account"}</h4>
                      <p className="text-[10px] text-slate-455 font-mono uppercase font-bold">{dl?.location}</p>
                      <div className="text-[11px] text-slate-650 bg-white border border-slate-100 border-l-2 border-l-blue-600 p-2.5 rounded-lg italic leading-relaxed mt-2 font-medium">
                        &ldquo;{v.purpose}&rdquo;
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 select-none flex justify-end">
            <button
              onClick={handleFormSubmit}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wide rounded-xl shadow-xs transition flex items-center gap-1.5"
            >
              <CheckCircle className="h-4 w-4" />
              <span>Submit & Apply Daily Task Despatches</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}
