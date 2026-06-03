import React, { useState, useEffect } from "react";
import { 
  Sparkles, 
  MessageSquare, 
  Mail, 
  Smartphone, 
  HelpCircle, 
  CheckCircle,
  Copy,
  AlertCircle,
  Send
} from "lucide-react";
import { Dealer } from "../types";

interface BroadcastSystemProps {
  dealers: Dealer[];
  preselectedDealer: Dealer | null;
}

export default function WhatsAppBroadcastSystem({
  dealers,
  preselectedDealer
}: BroadcastSystemProps) {
  const [selectedDealerId, setSelectedDealerId] = useState("");
  const [selectedTone, setSelectedTone] = useState<"supportive" | "professional" | "firm" | "urgent">("supportive");
  const [selectedChannel, setSelectedChannel] = useState<"WhatsApp" | "SMS" | "Email">("WhatsApp");
  const [extraIncentives, setExtraIncentives] = useState("");
  
  // Generating states
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  // Sending status simulation states
  const [isSending, setIsSending] = useState(false);
  const [sendLogs, setSendLogs] = useState<string[]>([]);
  const [sendSuccess, setSendSuccess] = useState(false);
  const [copiedDraft, setCopiedDraft] = useState(false);

  // Auto-sync if preselected dealer provided (from table click)
  useEffect(() => {
    if (preselectedDealer) {
      setSelectedDealerId(preselectedDealer.id);
      setSelectedTone(preselectedDealer.paymentStatus === "Critical" ? "urgent" : "supportive");
    } else if (dealers.length > 0 && !selectedDealerId) {
      setSelectedDealerId(dealers[0].id);
    }
  }, [preselectedDealer, dealers]);

  const activeDealer = dealers.find((d) => d.id === selectedDealerId);

  const handleCreateDraft = async () => {
    if (!activeDealer) return;

    setIsGenerating(true);
    setErrorMessage("");
    setSendSuccess(false);
    setSendLogs([]);
    setGeneratedDraft("");

    try {
      const response = await fetch("/api/generate-reminder", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          dealer: activeDealer,
          tone: selectedTone,
          channel: selectedChannel,
          extraTerms: extraIncentives
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Server failed to deliver draft scheme.");
      }

      setGeneratedDraft(data.draft || "Failed to parse text from AI.");
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err.message || "Endpoint error occurred.");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopyDraft = () => {
    if (!generatedDraft) return;
    navigator.clipboard.writeText(generatedDraft);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  const handleSimulateSend = () => {
    if (!generatedDraft || !activeDealer) return;

    setIsSending(true);
    setSendSuccess(false);
    setSendLogs(["Establishing communication connection..."]);

    const logs = [
      "Authenticating with messaging gateway API protocol...",
      `Sending payload to ${activeDealer.owner} (${activeDealer.phone})...`,
      "Compiling account balance statements...",
      "Dispatching draft template file...",
      "Message successfully delivered."
    ];

    logs.forEach((log, index) => {
      setTimeout(() => {
        setSendLogs((prev) => [...prev, log]);
        if (index === logs.length - 1) {
          setIsSending(false);
          setSendSuccess(true);
        }
      }, (index + 1) * 600);
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-slate-800 font-sans shadow-xs animate-fade-in">
      {/* 1. Configuration Left Column */}
      <div className="lg:col-span-5 bg-white p-6 border border-slate-200 rounded-2xl flex flex-col space-y-5 shadow-sm">
        <div>
          <h3 className="text-sm font-black uppercase tracking-wide text-slate-950 flex items-center gap-1.5 select-none">
            <Sparkles className="h-4.5 w-4.5 text-blue-600" />
            AI Reminder Config
          </h3>
          <p className="text-[11px] text-slate-500 font-medium mt-1 leading-relaxed">
            Specify the contact target, tone parameters, and billing discounts to draft custom notices.
          </p>
        </div>

        <div className="space-y-4">
          {/* Active Dealer dropdown picker */}
          <div className="space-y-1">
            <label className="block text-[9px] font-mono text-slate-455 uppercase tracking-wider font-extrabold mb-1.5">
              Select Client Account
            </label>
            <select
              value={selectedDealerId}
              onChange={(e) => {
                setSelectedDealerId(e.target.value);
                setGeneratedDraft("");
                setSendSuccess(false);
                setSendLogs([]);
              }}
              className="w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-50 border border-slate-205 text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition shadow-2xs"
            >
              {dealers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.name} (₹{(d.outstanding / 100000).toFixed(1)}L - {d.paymentStatus})
                </option>
              ))}
            </select>
          </div>

          {/* Target delivery channel */}
          <div className="space-y-1.5">
            <label className="block text-[9px] font-mono text-slate-455 uppercase tracking-wider font-extrabold mb-1.5">
              Select Delivery Channel
            </label>
            <div className="grid grid-cols-3 gap-2 text-center text-xs select-none">
              {[
                { id: "WhatsApp", icon: MessageSquare, label: "WhatsApp" },
                { id: "Email", icon: Mail, label: "Email" },
                { id: "SMS", icon: Smartphone, label: "SMS" }
              ].map((c) => {
                const Icon = c.icon;
                const isSelected = selectedChannel === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedChannel(c.id as any)}
                    className={`py-2 px-1 rounded-xl uppercase tracking-wider text-[10px] flex flex-col items-center justify-center gap-1.5 transition ${
                      isSelected
                        ? "bg-blue-600 text-white font-extrabold shadow-sm"
                        : "bg-slate-50 border border-slate-200 text-slate-500 font-bold hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5 shrink-0" />
                    <span>{c.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Delivery Tone Selector */}
          <div className="space-y-1.5">
            <label className="block text-[9px] font-mono text-slate-450 uppercase tracking-wider font-extrabold mb-1.5">
              Draft Delivery Tone
            </label>
            <div className="grid grid-cols-2 gap-2 text-xs select-none">
              {[
                { id: "supportive", label: "Partner-Centric", desc: "Collaborative, offers schemes" },
                { id: "professional", label: "Balanced Ledger", desc: "Formal record balancing audit" },
                { id: "firm", label: "Firm Overdue Alert", desc: "Warns about credit freezes" },
                { id: "urgent", label: "SAP Hold warning", desc: "Red flag, demands RTGS today" }
              ].map((t) => {
                const isSelected = selectedTone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedTone(t.id as any)}
                    className={`p-2.5 rounded-xl text-left transition flex flex-col justify-between h-15 border ${
                      isSelected
                        ? "bg-blue-50/70 text-blue-700 border-blue-250 shadow-2xs"
                        : "bg-slate-50 border border-slate-205 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold block leading-none">{t.label}</span>
                    <span className={`text-[9.5px] mt-1 leading-normal truncate w-full font-medium ${
                      isSelected ? "text-blue-600" : "text-slate-450"
                    }`}>
                      {t.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Customized dynamic prompts & terms */}
          <div className="space-y-1.5">
            <label className="block text-[9px] font-mono text-slate-455 uppercase tracking-wider font-extrabold mb-1.5">
              Incentive / Additional instructions (Optional)
            </label>
            <textarea
              placeholder="e.g. Offer 1.5% instant discount if RTGS cleared by 4 PM."
              value={extraIncentives}
              onChange={(e) => setExtraIncentives(e.target.value)}
              rows={3}
              className="w-full p-3.5 rounded-xl bg-slate-50 border border-slate-205 text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 font-medium leading-relaxed"
            />
          </div>

          {/* Generate submission button */}
          <button
            onClick={handleCreateDraft}
            disabled={isGenerating || !activeDealer}
            className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black text-xs uppercase tracking-wide transition flex items-center justify-center gap-2 shadow-sm disabled:opacity-45 select-none"
          >
            {isGenerating ? (
              <span className="flex items-center gap-2">
                <span className="h-3.5 w-3.5 rounded-full border-2 border-white/30 border-t-white animate-spin" />
                <span>Generating custom draft...</span>
              </span>
            ) : (
              <>
                <Sparkles className="h-4 w-4 shrink-0" />
                <span>Generate Custom Draft</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 2. Draft Response and Simulation Right Columns */}
      <div className="lg:col-span-7 bg-white p-6 border border-slate-200 rounded-2xl flex flex-col justify-between min-h-[460px] relative overflow-hidden shadow-sm">
        {/* Loading overlay with simulated text grids */}
        {isGenerating && (
          <div className="absolute inset-0 bg-white/75 backdrop-blur-xs z-20 flex flex-col items-center justify-center space-y-4 font-sans select-none">
            <div className="h-10 w-10 rounded-full border-4 border-blue-200 border-t-blue-650 animate-spin" />
            <div className="text-center font-sans">
              <p className="text-xs text-slate-800 font-extrabold">Generating custom notice...</p>
              <p className="text-[9px] font-mono text-blue-600 uppercase tracking-wider font-bold mt-1">Calling Gemini AI model</p>
            </div>
          </div>
        )}

        {/* Header toolbar */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 select-none">
          <h4 className="text-xs font-black uppercase tracking-wide text-slate-900 flex items-center gap-1.5">
            <MessageSquare className="h-4 w-4 text-blue-600 shrink-0" />
            Client Draft Sandbox
          </h4>
          
          {generatedDraft && (
            <button 
              onClick={handleCopyDraft}
              className="p-1 px-3 text-[9px] font-bold tracking-wider uppercase rounded-xl border border-slate-200 hover:bg-slate-55 transition text-slate-550 flex items-center gap-1.5"
            >
              {copiedDraft ? (
                <>
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                  <span className="text-emerald-700 font-black">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>Copy Draft</span>
                </>
              )}
            </button>
          )}
        </div>

        {/* Text workspace areas */}
        <div className="flex-1 my-4 flex flex-col">
          {errorMessage && (
            <div className="p-3.5 rounded-xl border border-rose-250 bg-rose-50 text-rose-700 text-xs font-sans flex items-start gap-2">
              <AlertCircle className="h-4 w-4 mt-0.5 flex-none" />
              <span className="font-semibold">{errorMessage}</span>
            </div>
          )}

          {!generatedDraft && !errorMessage ? (
            <div className="flex-1 border border-dashed border-slate-250 bg-slate-50/50 rounded-2xl flex flex-col items-center justify-center p-8 text-center text-slate-450 space-y-3">
              <div className="h-9 w-9 rounded-full bg-slate-100 border border-slate-150 flex items-center justify-center text-slate-400 opacity-70">
                <HelpCircle className="h-5 w-5" />
              </div>
              <div className="max-w-md font-sans select-none">
                <p className="text-xs font-black uppercase tracking-wider text-slate-800">Sandbox Workspace Empty</p>
                <p className="text-[10px] text-slate-500 font-medium mt-1 leading-relaxed">
                  Choose a target dealer on the left and click "Generate Custom Draft" to draft an auto-calculated alert notice.
                </p>
              </div>
            </div>
          ) : (
            <textarea
              value={generatedDraft}
              onChange={(e) => setGeneratedDraft(e.target.value)}
              className="flex-1 w-full p-4 rounded-xl bg-slate-50 border border-slate-205 text-xs text-slate-805 leading-relaxed placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-blue-500 resize-none font-medium text-left"
              placeholder="Live edit your generated reminder draft here..."
            />
          )}
        </div>

        {/* Live Simulation Gateways */}
        {generatedDraft && (
          <div className="border-t border-slate-100 pt-4 space-y-4">
            {/* Simulation Logger Feed */}
            {sendLogs.length > 0 && (
              <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-900 font-mono text-[9.5px] text-zinc-350 space-y-1.5 max-h-24 overflow-y-auto shadow-inner select-none text-left">
                <div className="flex items-center justify-between text-blue-400 border-b border-zinc-850 pb-1 mb-1 font-bold font-mono">
                  <span className="font-mono">DISPATCH LOG FEED</span>
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500 animate-ping font-mono" />
                </div>
                {sendLogs.map((log, i) => (
                  <div key={i} className="flex items-start gap-1 font-mono">
                    <span className="text-zinc-500 font-mono">&gt;</span>
                    <span className="truncate font-mono font-medium">{log}</span>
                  </div>
                ))}
              </div>
            )}

            {/* Simulated success status */}
            {sendSuccess && (
              <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-250 text-emerald-805 text-xs font-bold flex items-center gap-2 shadow-2xs select-none">
                <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
                <span>Simulated notification successfully dispatched to {(activeDealer as Dealer).name}!</span>
              </div>
            )}

            {/* Broadcast action button panel */}
            <div className="flex justify-end gap-3 select-none text-[10px] font-bold uppercase tracking-wider">
              <button
                onClick={() => setGeneratedDraft("")}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-500 hover:text-slate-800 rounded-xl transition"
              >
                Clear Sandbox
              </button>
              <button
                onClick={handleSimulateSend}
                disabled={isSending || isGenerating}
                className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-black transition flex items-center gap-1.5 shadow-xs"
              >
                <Send className="h-3.5 w-3.5 shrink-0 animate-pulse" />
                <span>{isSending ? "Dispatching..." : "Simulate Send"}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
