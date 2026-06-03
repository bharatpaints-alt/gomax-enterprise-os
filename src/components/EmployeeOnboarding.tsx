import React, { useState } from "react";
import { UserPlus, Sparkles, User, Mail, Phone, MapPin, Target, ShieldAlert, Award } from "lucide-react";
import { Employee } from "../types";

interface EmployeeOnboardingProps {
  onAddEmployee: (employee: Omit<Employee, "id" | "mtdSales" | "ytdSales" | "assignedDealerIds">) => void;
}

export default function EmployeeOnboarding({ onAddEmployee }: EmployeeOnboardingProps) {
  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    designation: "Field Employee",
    reportingManager: "Aryan Sharma",
    territory: "Guwahati Plains",
    joiningDate: new Date().toISOString().split("T")[0],
    monthlyTarget: 800000,
    annualTarget: 9600000
  });

  const [notification, setNotification] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.mobile || !formData.email) {
      alert("Please fill in Name, Mobile, and Email.");
      return;
    }

    onAddEmployee({
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email,
      designation: formData.designation,
      reportingManager: formData.reportingManager,
      territory: formData.territory,
      joiningDate: formData.joiningDate,
      monthlyTarget: formData.monthlyTarget,
      annualTarget: formData.annualTarget
    });

    setNotification(`Onboarding successful! Created active representative profile for ${formData.name}.`);
    setFormData({
      name: "",
      mobile: "",
      email: "",
      designation: "Field Employee",
      reportingManager: "Aryan Sharma",
      territory: "Guwahati Plains",
      joiningDate: new Date().toISOString().split("T")[0],
      monthlyTarget: 800000,
      annualTarget: 9600000
    });

    setTimeout(() => setNotification(""), 5000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-4xl mx-auto text-slate-800 shadow-sm">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6 select-none">
        <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center">
          <UserPlus className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-900">Field Force Onboarding Center</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Register new sales representatives, allocate circle territory mandates, and define annual collection/billing KPIs.
          </p>
        </div>
      </div>

      {notification && (
        <div className="p-4 mb-6 bg-blue-50 border border-blue-200 rounded-xl text-blue-800 text-xs font-bold flex items-center gap-2 select-none animate-pulse">
          <Sparkles className="h-4 w-4 shrink-0 text-blue-700" />
          <span>{notification}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* Representative Name */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Full Representative Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. Sunil Barua"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
                required
              />
            </div>
          </div>

          {/* Designation */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Role Designation</label>
            <select
              value={formData.designation}
              onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              className="w-full p-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
            >
              <option value="TSM">TSM (Territory Sales Manager)</option>
              <option value="ESM">ESM (Executive Sales Manager)</option>
              <option value="Field Employee">Field Employee / Rep</option>
              <option value="Sales Manager">Sales Manager</option>
            </select>
          </div>

          {/* Mobile phone */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Mobile Contact *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. +91 95400 12095"
                value={formData.mobile}
                onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
                required
              />
            </div>
          </div>

          {/* Professional Email */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Corporate Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="email"
                placeholder="e.g. sunil.b@gomax.com"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
                required
              />
            </div>
          </div>

          {/* Core Territory */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Core Territory Assignment</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                placeholder="e.g. Silchar Bypass Ring"
                value={formData.territory}
                onChange={(e) => setFormData({ ...formData, territory: e.target.value })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
              />
            </div>
          </div>

          {/* Reporting Line Manager */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Reporting Officer Manager</label>
            <div className="relative">
              <ShieldAlert className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="text"
                value={formData.reportingManager}
                onChange={(e) => setFormData({ ...formData, reportingManager: e.target.value })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-bold transition"
              />
            </div>
          </div>

          {/* Monthly target (₹) */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">MTD Sales Targets Quota (₹)</label>
            <div className="relative">
              <Target className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="number"
                value={formData.monthlyTarget}
                onChange={(e) => setFormData({ ...formData, monthlyTarget: Number(e.target.value), annualTarget: Number(e.target.value) * 12 })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-mono font-bold transition"
              />
            </div>
          </div>

          {/* Annual target (₹) */}
          <div>
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">YTD Annual Sales Target (₹)</label>
            <div className="relative">
              <Award className="absolute left-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
              <input
                type="number"
                value={formData.annualTarget}
                onChange={(e) => setFormData({ ...formData, annualTarget: Number(e.target.value) })}
                className="w-full pl-9.5 pr-3 py-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-mono font-bold transition"
              />
            </div>
          </div>

          {/* Joining Date */}
          <div className="md:col-span-2">
            <label className="block text-[9px] uppercase font-mono tracking-wider font-bold text-slate-400 mb-2">Company Roll Joining Date</label>
            <input
              type="date"
              value={formData.joiningDate}
              onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
              className="w-full p-3 text-xs bg-slate-50 border border-slate-205 text-slate-800 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 font-mono font-bold transition"
            />
          </div>
        </div>

        {/* Action Toolbar */}
        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 select-none">
          <button
            type="button"
            className="px-4 py-2 hover:bg-slate-50 border border-slate-202 rounded-xl text-xs uppercase tracking-wider text-slate-505 font-bold transition"
            onClick={() => setFormData({
              name: "",
              mobile: "",
              email: "",
              designation: "Field Employee",
              reportingManager: "Aryan Sharma",
              territory: "Guwahati Plains",
              joiningDate: new Date().toISOString().split("T")[0],
              monthlyTarget: 800000,
              annualTarget: 9600000
            })}
          >
            Clear Form
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl shadow-sm shadow-blue-100 transition"
          >
            Approve Representative
          </button>
        </div>
      </form>
    </div>
  );
}
