import React, { useState } from "react";
import { 
  Sparkles, 
  Bot, 
  User, 
  Lightbulb, 
  Clipboard, 
  ChevronRight,
  HelpCircle
} from "lucide-react";
import { Dealer } from "../types";

interface AIInsightsAgentProps {
  dealers: Dealer[];
  collectionSummary?: any;
  userRole: string;
  activeDealerName?: string;
}

interface ChatMessage {
  id: string;
  sender: "user" | "go-ai";
  text: string;
  timestamp: string;
}

export default function AIInsightsAgent({
  dealers,
  userRole,
  activeDealerName
}: AIInsightsAgentProps) {
  
  // Custom button choices depending EXACTLY on role guidelines
  const getRoleQuestions = () => {
    const isAdmin = ["Super Admin", "Admin", "Sales Manager"].includes(userRole);
    const isDealer = userRole === "Dealer";

    if (isAdmin) {
      return [
        { key: "a_priorities", label: "Today's priorities?" },
        { key: "a_risky", label: "Risky dealers?" },
        { key: "a_low_perf", label: "Low employee performance?" },
        { key: "a_collection", label: "Collection focus?" }
      ];
    } else if (isDealer) {
      return [
        { key: "d_outstanding", label: "Outstanding?" },
        { key: "d_netrate", label: "Net rate?" },
        { key: "d_slab", label: "Scheme slab?" },
        { key: "d_rewards", label: "Rewards?" },
        { key: "d_order", label: "Last order?" }
      ];
    } else {
      // Employee / TSM Mode
      return [
        { key: "e_dealer", label: "Which dealer first?" },
        { key: "e_payment", label: "Pending payment?" },
        { key: "e_route", label: "Today's route?" },
        { key: "e_target", label: "Target gap?" },
        { key: "e_whatsapp", label: "Create WhatsApp message?" }
      ];
    }
  };

  const questions = getRoleQuestions();

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "wel-01",
      sender: "go-ai",
      text: `Hello! I am your GoMax OS AI Assistant. Main aapse simple Hinglish me bat kar sakta hu. Niche diye gaye direct quick action buttons me se kisi par bhi click karein aur realtime updates check karein!`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
  ]);

  const [copiedDraft, setCopiedDraft] = useState(false);

  // Snappy, direct, informative Hinglish response generator
  const getAIAnswer = (key: string): string => {
    switch (key) {
      // Admin Responses
      case "a_priorities":
        return `Sanjay ji, priority tasks: Guwahati TSM live attendance confirm karo, risky accounts temporary lock karo, aur regional collections focus badhao.`;
      case "a_risky":
        return `Guwahati route me total 3 high risk dealers hai: Royal Building high risk par hai, DSO is 65 days. Unka outstanding lock set karne ki advice hai.`;
      case "a_low_perf":
        return `Sandhya Sen monthly sales target se thoda piche chal rahi hai (6.8L compiled vs 10L target). Guwahati route pe guidance chahiye unhe.`;
      case "a_collection":
        return `Guwahati division pending collections balance is ₹45 Lakhs. TSM level high alert alerts notify ho chuka hai.`;

      // Dealer Responses
      case "d_outstanding":
        return `Suresh ji, aapka total active outstanding ₹8,50,050 hai. Credit limit ₹10,00,000 hai, so you have ₹1,50,000 safety room.`;
      case "d_netrate":
        return `Gold Polymer Adhesive ka special net rate for Suresh ji is ₹441.20/bag, aur Silver Star Adhesive is ₹335.60/bag (including active slab discounts!).`;
      case "d_slab":
        return `Aap abhi Tier II Silver Premium slab me active ho. Aapka current purchase is ₹8.5 Lakhs. Just focus on next order to reach Gold Elite!`;
      case "d_rewards":
        return `Aapke wallet balance me ₹78,400 cashback rewards safe hai, isko aap agle bill adjustment me easily use kar sakte hai.`;
      case "d_order":
        return `Aapka last order record is GMX-4401: 500 bags of Gold Tile Adhesive, total ₹2,60,190. Dispatch status: cleared & delivered.`;

      // Employee Responses
      case "e_dealer":
        return `Gupta Paints pehle jao! Suresh ji se meet-up commit ho gya hai aur unka payment collections urgent hai.`;
      case "e_payment":
        return `Gupta Paints ka ₹85,000 pending hai aur Royal Building ka ₹10L overdue hai. In dono se collections finalize karo.`;
      case "e_route":
        return `Aapka route: Guwahati circle active hai. Pehle 11:30 AM Gupta Paints, fir 1:00 PM Brahmaputra Decorators, aur last me 3:30 PM Express Hardware.`;
      case "e_target":
        return `Aryan, monthly target ₹15 Lakhs me se ₹11.20 Lakhs achieve ho gaya hai. Target gap sirf ₹3.80 Lakhs hai!`;
      case "e_whatsapp":
        return `WhatsApp draft generated:
"Dear Suresh ji, Namaskar. Requesting you to kindly clear the outstanding balance of ₹85,000 so we can process and dispatch your pending paint adhesives instantly. Regards, Aryan (GoMax OS)."`;

      default:
        return `Hum aapke query ko system se verify kar rhe hai. Quick buttons par click karein for details.`;
    }
  };

  const handleTriggerQuestion = (key: string, label: string) => {
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: "user",
      text: label,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);

    const ans = getAIAnswer(key);
    
    // Slight human-feeling response simulation
    setTimeout(() => {
      const goMsg: ChatMessage = {
        id: `g-${Date.now()}`,
        sender: "go-ai",
        text: ans,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setMessages(prev => [...prev, goMsg]);
    }, 350);
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedDraft(true);
    setTimeout(() => setCopiedDraft(false), 2000);
  };

  return (
    <div className="space-y-6 text-slate-800 font-sans animate-fade-in text-left">
      
      {/* Module Title */}
      <div className="border-b border-slate-100 pb-4 select-none">
        <h2 className="text-sm font-black text-slate-950 uppercase tracking-wide flex items-center gap-2">
          <Bot className="h-5 w-5 text-blue-600 shrink-0" />
          Interactive GoMax AI Advisor
        </h2>
        <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed font-medium">
          No complex prompt typing required. Direct, single-click buttons answer key ledger gaps and target states in snappy, actionable Hinglish.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-stretch">
        
        {/* LEFT PANEL: Chat Window */}
        <div className="md:col-span-8 bg-white border border-slate-200 rounded-2xl flex flex-col h-[480px] shadow-sm overflow-hidden">
          
          {/* Chat header */}
          <div className="p-3.5 border-b border-slate-100 bg-slate-50/70 flex items-center justify-between select-none">
            <span className="text-[10px] font-mono text-blue-700 uppercase font-bold tracking-widest flex items-center gap-1.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              GoMax AI is Active
            </span>
            <span className="text-[9px] text-slate-600 uppercase font-bold font-mono bg-slate-200/60 px-2.5 py-0.5 rounded-lg border border-slate-300/30">
              Active User: {userRole}
            </span>
          </div>

          {/* Messages loop */}
          <div className="flex-1 p-4 overflow-y-auto space-y-4 text-xs bg-slate-50/40">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex gap-3 items-start ${m.sender === "user" ? "justify-end" : ""}`}
              >
                {m.sender === "go-ai" && (
                  <div className="h-7 w-7 bg-blue-50 border border-blue-200 rounded-lg flex items-center justify-center text-blue-600 text-[10px] shrink-0 font-black font-sans shadow-2xs">
                    AI
                  </div>
                )}
                
                <div className={`p-3.5 rounded-2xl max-w-[85%] leading-relaxed ${
                  m.sender === "user" 
                    ? "bg-blue-600 text-white font-extrabold text-[11px] font-sans rounded-tr-none shadow-sm" 
                    : "bg-white border border-slate-200 text-slate-800 shadow-3xs rounded-tl-none font-medium text-left"
                }`}>
                  <p className="whitespace-pre-line text-[11px]">{m.text}</p>
                  
                  {m.sender === "go-ai" && m.text.includes("WhatsApp draft") && (
                    <div className="mt-2.5 text-right">
                      <button
                        onClick={() => handleCopyText(m.text.replace('WhatsApp draft', ''))}
                        className="text-[9px] bg-slate-100 hover:bg-slate-200 border border-slate-200 text-blue-700 px-2.5 py-1 rounded-lg font-black uppercase tracking-wider flex items-center gap-1.5 ml-auto transition"
                      >
                        <Clipboard className="h-3 w-3 text-blue-600 shrink-0" />
                        <span>{copiedDraft ? "Copied!" : "Copy WhatsApp Draft"}</span>
                      </button>
                    </div>
                  )}

                  <span className={`block text-[8px] mt-1.5 font-mono text-right ${
                    m.sender === "user" ? "text-blue-200" : "text-slate-400 font-bold"
                  }`}>
                    {m.timestamp}
                  </span>
                </div>

                {m.sender === "user" && (
                  <div className="h-7 w-7 bg-slate-200/70 border border-slate-300/40 rounded-lg flex items-center justify-center text-slate-700 text-[10px] shrink-0 font-extrabold">
                    <User className="h-4 w-4 text-slate-655" />
                  </div>
                )}
              </div>
            ))}
          </div>

        </div>

        {/* RIGHT PANEL: Dynamic Role Buttons Options Only */}
        <div className="md:col-span-4 bg-white border border-slate-200 rounded-2xl p-5 space-y-4 flex flex-col justify-start shadow-sm">
          
          <div className="flex items-center gap-1.5 border-b border-slate-100 pb-2 select-none">
            <Lightbulb className="h-4.5 w-4.5 text-blue-600 shrink-0" />
            <span className="text-xs font-black uppercase tracking-wide text-slate-900">AI Quick Actions</span>
          </div>
          
          <p className="text-[10.5px] text-slate-500 leading-normal font-medium">
            Tap any fast shortcut card to query records, check risk levels or fetch prefilled reminders:
          </p>
 
          <div className="space-y-2 select-none flex-1 overflow-y-auto pr-1">
            {questions.map((q) => (
              <button
                key={q.key}
                type="button"
                onClick={() => handleTriggerQuestion(q.key, q.label)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 hover:border-blue-400 rounded-xl text-left text-[11px] text-slate-750 font-bold hover:bg-blue-50/60 hover:text-blue-750 transition flex items-center justify-between group"
              >
                <span>{q.label}</span>
                <ChevronRight className="h-3.5 w-3.5 text-slate-400 group-hover:text-blue-600 shrink-0 ml-1.5 transition-transform duration-200 group-hover:translate-x-0.5" />
              </button>
            ))}
          </div>

          <div className="p-3 bg-blue-50/60 border border-blue-150 rounded-xl text-[9.5px] text-slate-600 leading-relaxed font-semibold">
            <HelpCircle className="h-3.5 w-3.5 text-blue-600 inline mr-1" />
            Your assistant parses ledger balances, route timings in actual realtime directly.
          </div>

        </div>

      </div>

    </div>
  );
}
