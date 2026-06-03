import React, { useState } from "react";
import { UserPlus, Sparkles, Building2, User, Phone, MapPin, FileUp, ShieldCheck, DollarSign } from "lucide-react";
import { Dealer, Employee } from "../types";

interface DealerOnboardingProps {
  employees: Employee[];
  onAddDealer: (dealer: Omit<Dealer, "id" | "outstanding" | "dso" | "riskScore" | "aging" | "lastPayment" | "paymentStatus" | "disputedAmount"> & { openingBalance: number }) => void;
}

export default function DealerOnboarding({ employees, onAddDealer }: DealerOnboardingProps) {
  const [formData, setFormData] = useState({
    name: "",
    owner: "",
    phone: "",
    gstIn: "",
    location: "",
    address: "",
    creditLimit: 2000000,
    assignedEmployeeId: "",
    productInterest: "Gold Tile Adhesive (C1TE)",
    openingBalance: 500000,
    notes: ""
  });

  const [notification, setNotification] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.owner || !formData.phone) {
      alert("Please fill in all mandatory fields: Firm Name, Owner Name, Contact Phone.");
      return;
    }

    const assignedEmp = employees.find(emp => emp.id === formData.assignedEmployeeId);
    
    onAddDealer({
      name: formData.name,
      owner: formData.owner,
      phone: formData.phone,
      gstIn: formData.gstIn,
      location: formData.location || "Local Market",
      creditLimit: formData.creditLimit,
      assignedEmployeeId: formData.assignedEmployeeId || employees[0]?.id || "EMP01",
      assignedTsmId: assignedEmp?.reportingManager === "Aryan Sharma" ? "EMP01" : "EMP01",
      productInterest: formData.productInterest,
      openingBalance: formData.openingBalance,
      notes: formData.notes || "Newly onboarded sub-dealer.",
      isInsured: true,
      onboardingStatus: "Verification",
      documents: ["GSTIN Cert", "Blank Cheque"]
    });

    setNotification("Dealer Onboarding Process Saved & Submitted to Regional Finance Desk!");
    setFormData({
      name: "",
      owner: "",
      phone: "",
      gstIn: "",
      location: "",
      address: "",
      creditLimit: 2000000,
      assignedEmployeeId: "",
      productInterest: "Gold Tile Adhesive (C1TE)",
      openingBalance: 500000,
      notes: ""
    });
    
    setTimeout(() => setNotification(""), 5000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-4xl mx-auto text-slate-800 shadow-sm font-sans">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-4 mb-6 select-none">
        <div className="w-10 h-10 bg-blue-50 border border-blue-200 rounded-xl flex items-center justify-center shadow-xs">
          <UserPlus className="h-5 w-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-sm font-black uppercase tracking-wide text-slate-900 font-sans">GoMax Premium Dealer Registration</h2>
          <p className="text-[11px] text-slate-500 font-medium leading-relaxed mt-0.5">Create regional accounting entries, set initial balance limits, and assign accounts to field experts.</p>
        </div>
      </div>

      {notification && (
        <div className="p-4 mb-6 bg-blue-50 border border-blue-200 rounded-xl text-blue-700 text-xs font-semibold flex items-center gap-2">
          <Sparkles className="h-4 w-4 animate-bounce shrink-0 text-blue-600" />
          <span>{notification}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs text-slate-700">
          {/* Firm Name */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Firm Name *</label>
            <div className="relative">
              <Building2 className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Guwahati Marble & Adhesive Co."
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 font-sans transition"
                required
              />
            </div>
          </div>

          {/* Owner Name */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Proprietor / Owner Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Suresh Pujari"
                value={formData.owner}
                onChange={(e) => setFormData({ ...formData, owner: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 font-sans transition"
                required
              />
            </div>
          </div>

          {/* Contact Mobile */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Contact Phone *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. +91 98321 00412"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 font-sans transition"
                required
              />
            </div>
          </div>

          {/* GSTIN Number */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-455">GSTIN Registration</label>
            <div className="relative">
              <ShieldCheck className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. 18AAAAG1204F1Z3"
                value={formData.gstIn}
                onChange={(e) => setFormData({ ...formData, gstIn: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Location Area */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Location / Market Hub</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="e.g. Guwahati BYPass Road"
                value={formData.location}
                onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 font-sans transition"
              />
            </div>
          </div>

          {/* Primary Product Interest */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Core Product Line Interest</label>
            <select
              value={formData.productInterest}
              onChange={(e) => setFormData({ ...formData, productInterest: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
            >
              <option value="Gold Tile Adhesive (C1TE)">Gold Tile Adhesive (C1TE)</option>
              <option value="Silver Star (Type-1)">Silver Star (Type-1)</option>
              <option value="Diamond Platinum (Type-3)">Diamond Platinum (Type-3)</option>
              <option value="Wall Putty Premium">Wall Putty Premium</option>
              <option value="All Catalog Segments">All Catalog Segments</option>
            </select>
          </div>

          {/* Credit Limit (₹) */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Authorized Credit Limit (₹)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="number"
                value={formData.creditLimit}
                onChange={(e) => setFormData({ ...formData, creditLimit: Number(e.target.value) })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Opening Ledger balance */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Opening Ledger Outstanding Balance (₹)</label>
            <div className="relative">
              <DollarSign className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
              <input
                type="number"
                value={formData.openingBalance}
                onChange={(e) => setFormData({ ...formData, openingBalance: Number(e.target.value) })}
                className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
              />
            </div>
          </div>

          {/* Assigned Representative */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-455">Assigned Field Representative</label>
            <select
              value={formData.assignedEmployeeId}
              onChange={(e) => setFormData({ ...formData, assignedEmployeeId: e.target.value })}
              className="w-full px-3 py-2.5 border border-slate-205 rounded-xl bg-slate-50 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
            >
              <option value="">-- Assign Employee --</option>
              {employees.map(emp => (
                <option key={emp.id} value={emp.id}>{emp.name} ({emp.designation})</option>
              ))}
            </select>
          </div>

          {/* Documents Upload placeholder */}
          <div className="space-y-1.5">
            <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Document Registry Verification</label>
            <div className="border border-dashed border-slate-250 hover:border-blue-500 rounded-xl bg-slate-50 p-3 flex flex-col items-center justify-center text-center cursor-pointer transition">
              <FileUp className="h-5 w-5 text-slate-400 mb-1" />
              <span className="text-[10px] text-slate-700 font-bold font-sans">Click to attach KYC papers (GST / Cheque / PAN)</span>
              <span className="text-[8px] text-slate-400 font-mono mt-0.5">Accepted format: PDF, JPEG up to 10MB</span>
            </div>
          </div>
        </div>

        {/* Notes */}
        <div className="space-y-1.5">
          <label className="block text-[10px] uppercase font-mono tracking-wider font-bold text-slate-450">Credit Assessment / Strategic Remarks</label>
          <textarea
            rows={3}
            placeholder="Add specific credit evaluation notes, pricing scheme alignments, contract commitments..."
            value={formData.notes}
            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
            className="w-full px-3.5 py-3 rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-medium focus:outline-none focus:bg-white focus:border-blue-500 transition"
          />
        </div>

        {/* CTA Buttons */}
        <div className="flex justify-end gap-3 pt-3 border-t border-slate-100 select-none">
          <button
            type="button"
            className="px-4 py-2 border border-slate-200 hover:bg-slate-50 hover:border-slate-300 rounded-xl text-[10.5px] uppercase tracking-wider text-slate-500 font-black transition"
            onClick={() => setFormData({
              name: "",
              owner: "",
              phone: "",
              gstIn: "",
              location: "",
              address: "",
              creditLimit: 2000000,
              assignedEmployeeId: "",
              productInterest: "Gold Tile Adhesive (C1TE)",
              openingBalance: 500000,
              notes: ""
            })}
          >
            Clear Entries
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-[#fafafa] font-extrabold text-[11px] uppercase tracking-wider rounded-xl shadow-sm transition"
          >
            Submit Onboarding
          </button>
        </div>
      </form>
    </div>
  );
}
