import React, { useState } from "react";
import { 
  HelpCircle, 
  MessageSquare, 
  Plus, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  Search, 
  Camera, 
  FileText
} from "lucide-react";
import { Dealer } from "../types";

interface SupportCenterProps {
  dealer: Dealer;
  dealers: Dealer[];
  activeDealerId?: string;
}

interface SupportTicket {
  id: string;
  category: string;
  description: string;
  createdDate: string;
  imgUrl?: string; // image proof mock
  status: "Open" | "Assigned" | "Under Audit" | "Resolved";
  timeline: Array<{ text: string; date: string }>;
}

const SUPPORT_FAQS = [
  { q: "How is my cumulative scheme cashback calculated?", a: "GoMax computes slab incentives after invoice clearances. Once an invoice is marked Paid, scheme benefits decrease the net per-bag rates, and the rebate credits are instantly adjusted in your Ledger statement." },
  { q: "What should I do if a shipment arrives hardened?", a: "File a return claim immediately from the Returns section. Attach transit failure details, select the bags, and our TSM will auditing the batch for a dynamic Credit Note refund within 48 Hours." },
  { q: "How do I upgrade my authorized credit terms?", a: "Your dynamic risk score calculates every Sunday based on prompt settlements. Maintaining low DSO metrics automatically prompts the national billing team to unlock elite Gold Credit levels." },
  { q: "Can I redeem builder loyalty points directly as RTGS cash?", a: "Builders can redeem points via SMS OTP. Once verified, you can log a reimbursement claim, which settles into your ledger statement after standard factory audit checkouts." }
];

export default function SupportCenter({ dealer }: SupportCenterProps) {
  const [complaints, setComplaints] = useState<SupportTicket[]>([
    {
      id: "TKT-1002",
      category: "Material Damage",
      description: "Received 5 bags of Acrylic Primer with broken seals and leakage inside container boxes.",
      createdDate: "2026-05-20",
      status: "Resolved",
      timeline: [
        { text: "Ticket filed by dealer Suresh Gupta", date: "2026-05-20 10:12" },
        { text: "TSM Aryan Sharma assigned for audit check", date: "2026-05-20 14:00" },
        { text: "Damage verified. Credit Note GMX-CN-9921 issued successfully.", date: "2026-05-21 16:30" }
      ]
    },
    {
      id: "TKT-1082",
      category: "Logistics Delay",
      description: "Scheduled dispatch of 300 Putty bags from Guwahati Depot is late by 3 working days.",
      createdDate: "2026-05-25",
      status: "Assigned",
      timeline: [
        { text: "Ticket filed by dealer Suresh Gupta", date: "2026-05-25 09:30" },
        { text: "Logistics desk assigned to track fleet vehicle", date: "2026-05-25 11:30" }
      ]
    }
  ]);

  // Form Inputs
  const [newCategory, setNewCategory] = useState("Material Damage");
  const [newDesc, setNewDesc] = useState("");
  const [attachedImage, setAttachedImage] = useState<string | null>(null);
  const [ticketToast, setTicketToast] = useState("");
  
  // FAQ Search
  const [faqSearch, setFaqSearch] = useState("");

  const handleRaiseComplaint = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) return;

    const tktId = `TKT-${Math.floor(1000 + Math.random() * 9000)}`;
    const newClaim: SupportTicket = {
      id: tktId,
      category: newCategory,
      description: newDesc,
      createdDate: new Date().toISOString().split("T")[0],
      imgUrl: attachedImage || undefined,
      status: "Open",
      timeline: [
        { text: `Ticket created under Category: ${newCategory}`, date: new Date().toISOString().replace("T", " ").substring(0, 16) },
        { text: "Sourcing regional compliance officers...", date: new Date().toISOString().replace("T", " ").substring(0, 16) }
      ]
    };

    setComplaints([newClaim, ...complaints]);
    setNewDesc("");
    setAttachedImage(null);
    setTicketToast(`Support Complaint Registered successfully! Reference: ${tktId}. Tracking details compiled.`);
    setTimeout(() => setTicketToast(""), 5000);
  };

  const simulateImageGrab = () => {
    setAttachedImage("https://images.unsplash.com/photo-1541888946425-d81bb19240f5?q=80&w=300&auto=format&fit=crop");
  };

  const filteredFaqs = SUPPORT_FAQS.filter(faq => 
    faq.q.toLowerCase().includes(faqSearch.toLowerCase()) || faq.a.toLowerCase().includes(faqSearch.toLowerCase())
  );

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Supports Header */}
      <div className="p-6 rounded-2xl bg-white border border-slate-205 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm select-none">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax Authorized Support Desk
          </span>
          <h2 className="text-sm font-black text-slate-955 mt-2 uppercase tracking-wide">Support & complaints center</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            File warehouse material damage complaints, map transit short-delivery refunds, and trigger instant WhatsApp business responses to regional field officers.
          </p>
        </div>

        <div className="flex gap-2">
          <a
            href="https://wa.me/911234567890?text=GoMax%20OS%20Dealer%20Support%20Request"
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl flex items-center gap-1.5 shadow-sm shadow-emerald-100 transition"
          >
            <MessageSquare className="h-4 w-4 fill-current stroke-[1.5]" />
            <span>Business WhatsApp Desk</span>
          </a>
        </div>
      </div>

      {ticketToast && (
        <div className="p-4 bg-emerald-50 border border-emerald-250 text-emerald-800 text-xs font-sans rounded-xl font-bold animate-pulse">
          ✓ {ticketToast}
        </div>
      )}

      {/* 2. Form & timelines logs row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Col: Raising new Ticket form (5 cols) */}
        <div className="lg:col-span-5 p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
          <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 select-none">
            <Plus className="h-4.5 w-4.5 text-blue-600 font-black" />
            <span>File New Support Claim</span>
          </h3>

          <form onSubmit={handleRaiseComplaint} className="space-y-4 text-xs font-sans">
            <div>
              <label className="block text-[9.5px] font-mono font-bold text-slate-400 uppercase mb-2">Complaint Category</label>
              <select
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                className="w-full p-3 bg-slate-50 border border-slate-205 text-slate-800 rounded-xl font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
              >
                <option value="Material Damage">Material Damage / Wet Bags</option>
                <option value="Logistics Delay">Logistics & Shipments Delay</option>
                <option value="Slab billing dispute">Slab Calculator billing Dispute</option>
                <option value="Wrong SKU package">Wrong SKU/Packaging sent</option>
                <option value="Payment missing ledger">Payment missing in Ledger statement</option>
              </select>
            </div>

            <div>
              <label className="block text-[9.5px] font-mono font-bold text-slate-400 uppercase mb-2">In-Detail Sourcing Remarks</label>
              <textarea
                placeholder="Ex. 5 Bags under batch TS-02 (Guwahati Depot) found moisture infiltrated and completely hardened."
                value={newDesc}
                onChange={(e) => setNewDesc(e.target.value)}
                rows={4}
                className="w-full p-3 bg-slate-50 border border-slate-205 text-slate-800 placeholder-slate-400 rounded-xl focus:outline-none focus:bg-white focus:border-blue-500 leading-relaxed text-xs transition"
                required
              />
            </div>

            {/* Media Upload Simulation widget */}
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
              <span className="block text-[9px] font-mono font-black uppercase text-slate-400">Attached Proof of Hardening / Leakage</span>
              {attachedImage ? (
                <div className="relative rounded-lg overflow-hidden border border-slate-200 h-24">
                  <img src={attachedImage} alt="Simulated proof" className="w-full h-full object-cover" />
                  <button
                    type="button"
                    onClick={() => setAttachedImage(null)}
                    className="absolute top-1 right-1 bg-black/60 hover:bg-black text-white p-1 rounded-full"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={simulateImageGrab}
                  className="w-full flex items-center justify-center gap-2 py-3 border border-dashed border-slate-300 hover:border-slate-500 rounded-xl text-slate-500 font-bold transition text-[10px] uppercase font-mono bg-white"
                >
                  <Camera className="h-4 w-4" />
                  <span>Attach Warehouse Photo Proof</span>
                </button>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold uppercase text-[10.5px] tracking-wider rounded-xl transition shadow-sm shadow-blue-100"
            >
              Raise Complaint Ticket
            </button>
          </form>
        </div>

        {/* Right Col: Active tickets audit checklist (7 cols) */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-5 space-y-5 shadow-sm">
          <h3 className="text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-1.5 select-none">
            <Clock className="h-4.5 w-4.5 text-orange-650" />
            <span>Active Tickets Verification Log ({dealer.owner})</span>
          </h3>

          <div className="space-y-4 max-h-[420px] overflow-y-auto pr-1">
            {complaints.length === 0 ? (
              <p className="text-xs text-slate-400 p-8 text-center select-none font-bold italic">No active support tickets registered on files.</p>
            ) : (
              complaints.map((ticket) => (
                <div 
                  key={ticket.id} 
                  className="p-4 bg-slate-50 border border-slate-202 rounded-xl space-y-3.5 shadow-xs"
                >
                  <div className="flex flex-col sm:flex-row sm:justify-between items-start gap-2 select-none border-b border-slate-100 pb-2">
                    <div>
                      <span className="text-[9.5px] font-mono font-black text-blue-700">{ticket.id}</span>
                      <h4 className="text-slate-900 font-extrabold text-[11.5px] uppercase mt-0.5">{ticket.category}</h4>
                    </div>
                    <span className={`text-[9px] font-mono font-black uppercase px-2 py-0.5 rounded-lg border ${
                      ticket.status === "Resolved" 
                        ? "bg-emerald-50 border-emerald-200 text-emerald-700" 
                        : ticket.status === "Assigned"
                        ? "bg-blue-50 border-blue-200 text-blue-700"
                        : "bg-amber-50 border-amber-200 text-amber-700"
                    }`}>
                      {ticket.status}
                    </span>
                  </div>

                  <p className="text-slate-650 leading-relaxed text-[11.5px] select-text font-medium">{ticket.description}</p>

                  {ticket.imgUrl && (
                    <div className="rounded-lg overflow-hidden border border-slate-200 h-28 w-2/3 select-none">
                      <img src={ticket.imgUrl} alt="Attached proof" className="w-full h-full object-cover" />
                    </div>
                  )}

                  {/* Complaint timeline logs */}
                  <div className="bg-white p-3 rounded-xl border border-slate-201 space-y-2 text-[10px] font-mono select-none">
                    <span className="text-slate-400 block uppercase font-sans text-[8px] font-black tracking-wider border-b border-dashed border-slate-100 pb-1">Milestone Audit Trail</span>
                    {ticket.timeline.map((tl, i) => (
                      <div key={i} className="flex gap-2 items-start leading-normal text-[10px]">
                        <span className="text-emerald-600 py-0.5 font-bold">✓</span>
                        <div>
                          <span className="text-slate-700 block font-sans font-medium">{tl.text}</span>
                          <span className="text-slate-400 text-[9px] block mt-0.5">{tl.date}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* 3. Sourcing FAQs */}
      <div className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
        <h4 className="text-xs font-black uppercase tracking-wider text-slate-800 flex items-center gap-1.5 select-none">
          <HelpCircle className="h-4.5 w-4.5 text-blue-600" />
          <span>Regional Sourcing FAQ Desk</span>
        </h4>
        
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"><Search className="h-4.5 w-4.5" /></span>
          <input
            type="text"
            placeholder="Search FAQs (Ex. cashback, damage, direct credit, pricing)..."
            value={faqSearch}
            onChange={(e) => setFaqSearch(e.target.value)}
            className="w-full pl-9.5 pr-4 py-2.5 bg-slate-50 border border-slate-205 text-xs font-medium text-slate-800 focus:outline-none focus:border-blue-600 focus:bg-white placeholder-slate-400 rounded-xl transition"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFaqs.map((faq, i) => (
            <div key={i} className="p-4 bg-slate-50 border border-slate-150 rounded-xl space-y-1.5 hover:border-slate-300 transition">
              <span className="text-slate-905 font-bold block text-xs leading-normal">Q: {faq.q}</span>
              <p className="text-slate-500 text-[11px] leading-relaxed font-sans font-medium">A: {faq.a}</p>
            </div>
          ))}
          {filteredFaqs.length === 0 && (
            <div className="col-span-2 text-center py-4 text-slate-400 font-bold italic text-xs">No matching answers found inside GoMax FAQ vaults.</div>
          )}
        </div>
      </div>

    </div>
  );
}

// Simple absolute mock icon clean up path helper
interface XProps {
  className?: string;
}
function X({ className }: XProps) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className={className}>
      <line x1="18" y1="6" x2="6" y2="18"></line>
      <line x1="6" y1="6" x2="18" y2="18"></line>
    </svg>
  );
}
