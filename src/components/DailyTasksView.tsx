import React, { useState } from "react";
import { ClipboardCheck, Sparkles, CheckSquare, Clock, AlertTriangle, MessageSquare, Play } from "lucide-react";
import { DailyTask, Employee } from "../types";

interface DailyTasksViewProps {
  tasks: DailyTask[];
  employees: Employee[];
  activeEmployeeId: string;
  onUpdateTaskStatus: (taskId: string, status: DailyTask["status"], remarks: string) => void;
}

export default function DailyTasksView({ tasks, employees, activeEmployeeId, onUpdateTaskStatus }: DailyTasksViewProps) {
  const [selectedTaskFieldFilter, setSelectedTaskFieldFilter] = useState("all");
  const [remarksInputs, setRemarksInputs] = useState<Record<string, string>>({});

  const currentUser = employees.find(e => e.id === activeEmployeeId) || employees[0];

  const handleUpdateStatus = (taskId: string, nextStatus: DailyTask["status"]) => {
    const currentRemarks = remarksInputs[taskId] || "";
    onUpdateTaskStatus(taskId, nextStatus, currentRemarks);
  };

  const filteredTasks = tasks.filter((t) => {
    if (selectedTaskFieldFilter === "all") return true;
    return t.status === selectedTaskFieldFilter;
  });

  const aggregateExpectedRecovery = filteredTasks.reduce((acc, curr) => acc + curr.expectedCollection, 0);

  return (
    <div className="space-y-6 text-slate-800 font-sans animate-fade-in">
      
      {/* 1. Header Area */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white p-5 border border-slate-200 rounded-2xl shadow-sm">
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-2">
            <ClipboardCheck className="h-4.5 w-4.5 text-blue-600 shrink-0" />
            GoMax Field Task Dispatch Desk
          </h2>
          <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-medium">
            Execute pending site collections, stock checkups, or credit ledger audit logs.
          </p>
        </div>

        {/* Filters */}
        <div>
          <select
            value={selectedTaskFieldFilter}
            onChange={(e) => setSelectedTaskFieldFilter(e.target.value)}
            className="px-3.5 py-2.5 text-xs rounded-xl border border-slate-205 bg-slate-50 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 font-sans transition"
          >
            <option value="all">All Dispatched Daily Tasks</option>
            <option value="Pending">Pending Tasks</option>
            <option value="In Progress">In Progress Tasks</option>
            <option value="Completed">Completed Tasks</option>
            <option value="Missed">Missed / Postponed Tasks</option>
          </select>
        </div>
      </div>

      <div className="flex justify-between items-center bg-white border border-slate-200 px-5 py-3 rounded-2xl shadow-xs text-xs select-none">
        <span className="text-slate-500 uppercase font-bold tracking-wide text-[10.5px]">Total expected cash collections across loaded set:</span>
        <span className="text-blue-750 font-black font-mono bg-blue-50 border border-blue-200 px-3 py-1 rounded-lg">₹{aggregateExpectedRecovery.toLocaleString("en-IN")}</span>
      </div>

      {/* 2. Task Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredTasks.length === 0 ? (
          <div className="col-span-2 text-center py-12 italic text-slate-400 text-xs font-medium bg-white border border-slate-200 rounded-2xl">No active tasks loaded in this status scope.</div>
        ) : (
          filteredTasks.map((t) => {
            const isCompleted = t.status === "Completed";
            const isInProgress = t.status === "In Progress";
            const isMissed = t.status === "Missed";
            const isPending = t.status === "Pending";

            return (
              <div 
                key={t.id} 
                className={`p-5 rounded-2xl bg-white border shadow-sm transition space-y-4 ${
                  isCompleted 
                    ? "border-emerald-250 bg-emerald-50/15" 
                    : isMissed 
                      ? "border-rose-250 bg-rose-50/15" 
                      : isInProgress 
                        ? "border-amber-250 bg-amber-50/15" 
                        : "border-slate-200"
                }`}
              >
                {/* Header info */}
                <div className="flex justify-between items-start border-b border-slate-100 pb-2.5 select-none">
                  <div className="min-w-0">
                    <span className={`px-2.5 py-0.5 rounded-xl text-[9px] font-extrabold uppercase tracking-wider block w-max mb-1.5 leading-none ${
                      t.priority === "High" 
                        ? "bg-rose-50 text-rose-700 border border-rose-205" 
                        : t.priority === "Medium"
                          ? "bg-amber-50 text-amber-700 border border-amber-205"
                          : "bg-slate-50 border border-slate-200 text-slate-500"
                    }`}>
                      {t.priority} Priority
                    </span>
                    <h3 className="text-xs font-black text-slate-900 truncate uppercase tracking-tight">{t.dealerName}</h3>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-medium">Visit Target Time: <span className="text-blue-650 font-bold font-mono">{t.visitTime}</span></p>
                  </div>

                  <span className={`px-2.5 py-1 rounded-xl text-[9px] font-extrabold uppercase tracking-wider inline-flex items-center leading-none ${
                    isCompleted 
                      ? "bg-emerald-50 text-emerald-700 border border-emerald-205" 
                      : isInProgress 
                        ? "bg-amber-50 text-amber-700 border border-amber-205 animate-pulse"
                        : isMissed 
                          ? "bg-rose-50 text-rose-700 border border-rose-205"
                          : "bg-slate-50 text-slate-500 border border-slate-205"
                  }`}>
                    {t.status}
                  </span>
                </div>

                {/* KPI details */}
                <div className="grid grid-cols-2 gap-4 text-xs font-mono py-1 select-none">
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-[9px] font-bold font-sans text-slate-450 block uppercase tracking-wider">Expected Recovery</span>
                    <span className="font-extrabold block mt-0.5 text-slate-900 font-mono text-xs">₹{t.expectedCollection.toLocaleString("en-IN")}</span>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="text-[9px] font-bold font-sans text-slate-450 block uppercase tracking-wider">Target Order Volume</span>
                    <span className="font-extrabold block mt-0.5 text-slate-900 font-mono text-xs">₹{t.expectedOrder.toLocaleString("en-IN")}</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[9px] font-bold font-sans text-slate-500 uppercase tracking-wider block">Field Action Plan</span>
                  <div className="text-[11px] text-slate-650 leading-relaxed font-sans italic bg-slate-50 p-2.5 rounded-xl border border-slate-100 flex items-start gap-1.5">
                    <MessageSquare className="h-3.5 w-3.5 text-blue-600 shrink-0 mt-0.5" />
                    <span className="font-medium text-slate-705">{t.remarks || "No site remarks logged. Reconcile with client directly."}</span>
                  </div>
                </div>

                {/* Submitting remarks action panel */}
                {!isCompleted && !isMissed && (
                  <div className="pt-2 border-t border-slate-100 space-y-2.5">
                    <div className="space-y-1">
                      <label className="block text-[8px] uppercase tracking-wider text-slate-500 font-extrabold mb-1">Update Field Remarks Log</label>
                      <input
                        type="text"
                        placeholder="e.g. Cleared pending bill via cheque #99401..."
                        value={remarksInputs[t.id] || ""}
                        onChange={(e) => setRemarksInputs({ ...remarksInputs, [t.id]: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-medium focus:outline-none focus:bg-white focus:border-blue-500 font-sans"
                      />
                    </div>

                    <div className="flex justify-end gap-2 text-[10px] font-black uppercase tracking-wider select-none">
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(t.id, "Missed")}
                        className="px-3 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-xl transition"
                      >
                        Mark Missed
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(t.id, "In Progress")}
                        className="px-3 py-2 border border-amber-200 text-amber-600 hover:bg-amber-50 rounded-xl transition"
                      >
                        In Progress
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateStatus(t.id, "Completed")}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition shadow-sm"
                      >
                        Mark Completed
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
