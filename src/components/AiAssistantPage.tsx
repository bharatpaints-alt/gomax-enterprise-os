import React, { useState, useRef, useEffect } from "react";
import { 
  Sparkles, 
  User, 
  Send, 
  RotateCcw, 
  Bot, 
  HelpCircle, 
  Compass, 
  ChevronRight,
  TrendingUp,
  MapPin,
  Calendar,
  Layers,
  ArrowRight
} from "lucide-react";
import { Dealer, Order, DailyTask } from "../types";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface AiAssistantPageProps {
  dealers: Dealer[];
  orders: Order[];
  tasks: DailyTask[];
  userRole: string;
  activeDealerId?: string;
}

export default function AiAssistantPage({ 
  dealers, 
  orders, 
  tasks, 
  userRole,
  activeDealerId = "D01"
}: AiAssistantPageProps) {
  
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "m0",
      role: "assistant",
      content: `Hello! I am your **GoMax OS AI Advisor**. I am primed with real-time portfolio outstanding metrics, location logistics factors, and TSM agendas.

How can I help you optimize your paint distribution network operations today? Feel free to type custom questions or click any of the regional starter macros on the left.`,
      timestamp: new Date()
    }
  ]);

  const [inputVal, setInputVal] = useState("");
  const [isComputing, setIsComputing] = useState(false);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom of chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isComputing]);

  // Specific dealer dataset calculation context for fallbacks
  const targetDealer = dealers.find(d => d.id === activeDealerId) || dealers[0];

  // Quick suggestions depend on the user's role
  const getSuggestions = () => {
    if (userRole === "Dealer") {
      return [
        { label: "My Outstanding Balance", text: "Show my outstanding balance, days outstanding, and credit limit." },
        { label: "My Recent Shipments", text: "List my recent shipments booked in the system." },
        { label: "Loyalty Tier Progress", text: "Check my rewards status and target progress to reach the next slot." },
        { label: "Calculate Net Rate/Bag", text: "How is the net price per adhesive bag calculated with taxes?" }
      ];
    } else if (["Field Employee", "TSM"].includes(userRole)) {
      return [
        { label: "Check Today's Agenda", text: "What are my assigned field visit itinerary tasks for Aryan Sharma today?" },
        { label: "Outstanding Recovery Targets", text: "Show outstanding collection targets with visit details." },
        { label: "Critical Account Warning List", text: "Who are my top priority critical accounts to visit immediately?" },
        { label: "My Sales Target Quota Gap", text: "How close am I to achieving my monthly sales targets?" }
      ];
    } else {
      // Super Admin or Admin style
      return [
        { label: "List High-Risk Dealers", text: "Check high credit-risk dealers exceeding safe DSO limits." },
        { label: "Depot Stock Alerts", text: "List paint inventory items running low at the Guwahati depot." },
        { label: "National Portfolio Diagnostics", text: "Provide a diagnostic view of national collections and delay buckets." },
        { label: "Geographical Weak Spots", text: "Which regional circles are underperforming in sales and outstanding?" },
        { label: "Sales Strategy Advice", text: "Propose customizable strategies to boost adhesives and putty sales." }
      ];
    }
  };

  // Safe fallback answers offline or direct matching
  const generateStaticFallback = (text: string): string => {
    const q = text.toLowerCase();
    
    if (q.includes("outstanding") || q.includes("dues") || q.includes("balance")) {
      return `### Ledger Outstanding Summary for **${targetDealer?.name || "Kamakhya Traders"}**:
- **Balance Outstanding**: ₹${targetDealer?.outstanding.toLocaleString("en-IN")}
- **Active Credit Limit**: ₹${targetDealer?.creditLimit.toLocaleString("en-IN")}
- **Current DSO Index**: **${targetDealer?.dso} Days** (${targetDealer?.paymentStatus || "DELAYED"})
- **Pending Collection Call**: Aryan Sharma scheduled for visit tomorrow.
- **Safety Rating**: ${targetDealer?.riskScore < 50 ? "✅ HEALTHY" : "⚠️ AT RISK (Check RTGS clearance)"}`;
    }

    if (q.includes("ship") || q.includes("order") || q.includes("last")) {
      const gOrders = orders.filter(o => o.dealerId === targetDealer?.id);
      if (gOrders.length === 0) return "No orders found in recent dispatches for Suresh Gupta Paints.";
      const lines = gOrders.map(o => `- Invoice **${o.invoiceNo}**: Booked on **${o.date}** with ${o.quantity} blocks of *${o.product}* | Total Bill Value: **₹${o.totalAmount.toLocaleString()}**`).join("\n");
      return `### Recent Shipped Invoices:\n${lines}\n\n*Dispached via Regional Logistics Center - Guwahati Industrial Circle.*`;
    }

    if (q.includes("rewards") || q.includes("tier") || q.includes("loyalty")) {
      const dealerOrders = orders.filter(o => o.dealerId === targetDealer?.id);
      const bagSum = dealerOrders.reduce((sum, o) => sum + o.quantity, 0);
      const loyaltyPts = Math.round(bagSum * 1.5);
      return `### Loyalty Points & Tier Progress:  
- **Registered Partner**: ${targetDealer?.name}
- **Sourcing Volume Achievement**: **${bagSum} Bags MTD**
- **Loyalty Coins Balance**: **${loyaltyPts} Coins** (Estimated value: ₹${loyaltyPts * 5})
- **Active Status Tier**: **Tier III - GOLD MEMBER**  
- **Milestone Goal**: Clear an additional **150 Bags** to unlock *Sovereign Platinum Pricing Privilege*.`;
    }

    if (q.includes("net rate") || q.includes("price") || q.includes("formula")) {
      return `### Cash Discount / Net Rate Formulation:  
We have applied the standard modern tax ledger parameters to evaluate pricing dynamically:
1. **DLP Product Base**: ₹480 / Bag *(GoMax Gold Ultra C2TE)*
2. **Bill-Value Slate Discount**: -₹24 *(Value-based 5% tier applied)*
3. **Circular Scheme Cashback**: -₹15 *(Guwahati region promotional)*
4. **GST Ledger Additions (18%)**: +₹79.38  

**⭐ Ultimate Cost to Dealer: ₹441.38 per Bag (Net of Rebates)**`;
    }

    if (q.includes("agenda") || q.includes("tasks") || q.includes("schedule")) {
      const empTasks = tasks.slice(0, 3);
      const rows = empTasks.map(t => `- **${t.dealerName}** (${t.visitTime}): Expected outstanding collection ₹${t.expectedCollection.toLocaleString()} | **Status: ${t.status}**`).join("\n");
      return `### Active Route Itinerary Planner (Aryan Sharma):
${rows}
\n*Assisted by Geofencing Check-in / Check-out validators in the mobile app.*`;
    }

    if (q.includes("risk") || q.includes("critical") || q.includes("danger")) {
      const riskDealers = dealers.filter(d => d.riskScore > 65);
      const list = riskDealers.map(d => `- **${d.name}**: Risk Score **${d.riskScore}/100** | Dues: ₹${d.outstanding.toLocaleString()} *(DSO: ${d.dso} Days - Overdue Limit)*`).join("\n");
      return `### Credit Risk Control Warnings (Super Admin Action Items):\n${list}\n\n*Recommendation: Trigger strict credit holds on the accounts where DSO is above 50 Days.*`;
    }

    if (q.includes("stock") || q.includes("inventory") || q.includes("depot")) {
      return `### Low Stock Warnings (Guwahati Depot Circle):
- **GoMax WeatherMax Shield (Royal Cream)**: 45 Buckets left *(Reorder suggested: 100 units)*
- **Tile Grout Powder formulations**: 110 Blocks left *(Moderate limit)*
- All other base adhesive and wall putty lines exceed safety buffer capacities (12+ dry days storage).`;
    }

    // Default intelligent helper fallback
    return `### Strategic Business intelligence Insight:
Based on the **GoMax OS Database Metrics** for user role **${userRole}**:
- Total checked regional portfolios show **${dealers.length} Active accounts**.
- Average accounts receivable cycles remain consolidated under **42 Days**.
- Ensure all cash flow balances are posted and cleared via electronic RTGS before the 28th current dispatch target.

*Would you like me to analyze details for a specific dealer region?*`;
  };

  const handleSendMessage = async (customText?: string) => {
    const textToSend = customText ? customText.trim() : inputVal.trim();
    if (!textToSend) return;

    if (!customText) {
      setInputVal("");
    }

    // Append user message
    const userMsg: Message = {
      id: `u-${Date.now()}`,
      role: "user",
      content: textToSend,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMsg]);
    setIsComputing(true);

    try {
      // Connect to server-side Gemini Proxy `/api/insights`
      const requestPayload = {
        messages: [...messages, userMsg].map(m => ({
          role: m.role,
          content: m.content
        })),
        dealers,
        collectionSummary: {
          totalOutstanding: "₹1.65 Crore",
          averageDso: "42 Days",
          riskCoverage: "84%",
          badDebtRatio: "1.2%"
        },
        userRole,
        activeDealerName: targetDealer?.name || ""
      };

      const response = await fetch("/api/insights", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(requestPayload)
      });

      if (!response.ok) {
        throw new Error("Proxy error or server unreachable");
      }

      const data = await response.json();
      
      const assistantMsg: Message = {
        id: `a-${Date.now()}`,
        role: "assistant",
        content: data.answer || "No response back from Gemini model endpoint.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, assistantMsg]);

    } catch (err) {
      console.warn("Server Gemini Proxy unavailable, applying smart contextual rule engine.", err);
      
      // Delay for premium simulation experience, then push fallback
      setTimeout(() => {
        const fallbackAnswer = generateStaticFallback(textToSend);
        const assistantMsg: Message = {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: fallbackAnswer,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, assistantMsg]);
      }, 750);

    } finally {
      setIsComputing(false);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm("Do you want to reset the chat logs?")) {
      setMessages([
        {
          id: "m0",
          role: "assistant",
          content: "Chat history cleared. Ledger audit queries are initialized.",
          timestamp: new Date()
        }
      ]);
    }
  };

  return (
    <div className="text-slate-850 font-sans max-w-6xl mx-auto space-y-6">
      
      {/* Upper banner defining AI capability */}
      <div className="p-5 rounded-2xl bg-white border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4 select-none shadow-sm">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax Direct AI Agent Suite
          </span>
          <h2 className="text-sm font-black text-slate-900 mt-2 uppercase tracking-wide flex items-center gap-1.5 font-sans">
            <Sparkles className="h-4.5 w-4.5 text-blue-600 animate-pulse" />
            <span>GoMax GPT Intelligence desk</span>
          </h2>
          <p className="text-[11px] text-slate-500 mt-1 font-sans leading-relaxed">
            Fully conversational strategic copilot backed by Gemini LLM. Retrieve insights on delayed balance cycles, paint inventory warnings, and cash rebate schemas instantly.
          </p>
        </div>

        <button 
          onClick={handleClearHistory}
          className="px-3.5 py-1.5 border border-slate-200 hover:bg-slate-50 text-[10.5px] uppercase tracking-wide font-mono font-extrabold text-slate-500 rounded-xl transition flex items-center gap-1.5 shrink-0 self-start md:self-center"
        >
          <RotateCcw className="h-3.5 w-3.5 text-slate-400" />
          <span>Clear Logs</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch">
        
        {/* Left Side Menu: Macros suggested starting prompts */}
        <div className="lg:col-span-1 bg-white border border-slate-200 rounded-2xl p-4.5 space-y-4 shadow-sm flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="pb-2 border-b border-slate-100 flex items-center gap-1.5 select-none">
              <Compass className="h-4.5 w-4.5 text-blue-650" />
              <h3 className="text-xs font-black text-slate-900 uppercase tracking-wide">Suggested Macros</h3>
            </div>
            
            <p className="text-[10.5px] text-slate-505 font-medium leading-relaxed select-none">
              Role: <b className="text-blue-700 font-bold uppercase">{userRole} Workspace</b>. Click any indicator pattern below to populate query:
            </p>

            <div className="space-y-2 pt-1">
              {getSuggestions().map((s, index) => (
                <button
                  key={index}
                  onClick={() => handleSendMessage(s.text)}
                  disabled={isComputing}
                  className="w-full text-left p-2.5 bg-slate-50 hover:bg-blue-50/50 border border-slate-150 hover:border-blue-200 rounded-xl hover:text-blue-900 transition flex items-start gap-1.5 font-sans group disabled:opacity-50"
                >
                  <ChevronRight className="h-3.5 w-3.5 mt-0.5 text-slate-400 group-hover:text-blue-600 shrink-0 transition" />
                  <span className="text-[11px] font-bold text-slate-700 group-hover:text-blue-800 leading-snug">{s.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-100 text-[10px] text-slate-400 font-mono select-none space-y-1">
            <div className="flex items-center gap-1.5 text-slate-500 font-bold uppercase">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-ping" />
              <span>Gemini 3.5 Core</span>
            </div>
            <p className="leading-normal leading-relaxed">Context: Suresh Gupta paints & depot dispatches ledger.</p>
          </div>
        </div>

        {/* Right Side: Major ChatGPT style viewport */}
        <div className="lg:col-span-3 bg-white border border-slate-200 rounded-2xl flex flex-col justify-between overflow-hidden shadow-sm h-[520px]">
          
          {/* Messages Stream container */}
          <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/20 max-h-[440px]">
            {messages.map((m) => {
              const isUser = m.role === "user";
              return (
                <div key={m.id} className={`flex gap-3 w-full max-w-4xl text-xs ${isUser ? "justify-end" : "justify-start"}`}>
                  
                  {/* Bot Avatar on Left */}
                  {!isUser && (
                    <div className="h-8 w-8 bg-blue-100 border border-blue-200 text-blue-700 flex items-center justify-center rounded-xl shrink-0">
                      <Bot className="h-4.5 w-4.5 stroke-[2.5px]" />
                    </div>
                  )}

                  <div className={`p-4 rounded-2xl leading-relaxed text-[11.5px] max-w-[85%] border shadow-xs ${
                    isUser 
                      ? "bg-blue-600 border-blue-600 text-white font-medium rounded-br-none" 
                      : "bg-white border-slate-201 text-slate-800 font-sans rounded-bl-none"
                  }`}>
                    {/* Username or Bot identifier */}
                    <div className={`text-[10px] uppercase font-bold tracking-wider mb-1 select-none font-mono flex items-center gap-1 ${isUser ? "text-blue-100 justify-end" : "text-blue-700"}`}>
                      {isUser ? (
                        <>
                          <span>Registered {userRole}</span>
                          <User className="h-3 w-3" />
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-3.5 w-3.5 text-orange-500" />
                          <span>Myawaaz AI Consultant</span>
                        </>
                      )}
                    </div>
                    
                    {/* Message detail - handles linebreaks/markdown simple headings */}
                    <div className="space-y-2 select-text whitespace-pre-wrap leading-relaxed">
                      {m.content.split("\n").map((line, idx) => {
                        // Check if line defines markdown headers
                        if (line.startsWith("### ")) {
                          return <h4 key={idx} className="font-black text-xs uppercase tracking-wider block pt-2 pb-1 text-slate-900 border-l-2 border-blue-400 pl-1.5">{line.substring(4)}</h4>;
                        }
                        if (line.startsWith("## ")) {
                          return <h3 key={idx} className="font-extrabold text-sm uppercase tracking-wider block pt-2 pb-1 text-slate-950 border-b pb-1 font-mono">{line.substring(2)}</h3>;
                        }
                        // Check bold matches
                        const boldRegex = /\*\*(.*?)\*\*/g;
                        const hasBold = boldRegex.test(line);
                        
                        let renderedText: React.ReactNode = line;
                        if (hasBold) {
                          const parts = line.split(/\*\*/g);
                          renderedText = parts.map((part, i) => i % 2 === 1 ? <b key={i} className={isUser ? "text-white font-extrabold" : "text-slate-950 font-black"}>{part}</b> : part);
                        }

                        return <p key={idx} className="leading-relaxed leading-normal">{renderedText}</p>;
                      })}
                    </div>
                  </div>

                  {/* User Avatar on right */}
                  {isUser && (
                    <div className="h-8 w-8 bg-blue-600 border border-blue-500 text-white flex items-center justify-center rounded-xl shrink-0 font-black font-mono text-[10px]">
                      {userRole.substring(0, 2).toUpperCase()}
                    </div>
                  )}

                </div>
              );
            })}

            {isComputing && (
              <div className="flex gap-3 text-xs justify-start items-start animate-pulse">
                <div className="h-8 w-8 bg-blue-100 border border-blue-200 text-blue-700 flex items-center justify-center rounded-xl shrink-0">
                  <Bot className="h-4.5 w-4.5 animate-bounce" />
                </div>
                <div className="p-4 rounded-2xl bg-white border border-slate-205 text-slate-500 max-w-[80%] rounded-bl-none space-y-2.5">
                  <div className="h-3 bg-slate-200 w-24 rounded-lg" />
                  <div className="space-y-1.5">
                    <div className="h-2.5 bg-slate-100 w-64 rounded-md" />
                    <div className="h-2.5 bg-slate-100 w-52 rounded-md" />
                  </div>
                  <div className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest pt-1">
                    Connecting models over dynamic proxy parameters...
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>

          {/* Dynamic footer persistent input form */}
          <form 
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="p-3 bg-white border-t border-slate-200 flex gap-2 items-center select-none shrink-0"
          >
            <input
              type="text"
              placeholder={`Ask Gemini about outstanding amounts, regional rates, putty bonus schemas...`}
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              disabled={isComputing}
              className="flex-1 py-3 px-4 outline-none border border-slate-200 rounded-xl text-xs font-semibold font-sans bg-slate-50 focus:bg-white focus:border-blue-600 transition disabled:opacity-50"
            />
            
            <button
              type="submit"
              disabled={isComputing || !inputVal.trim()}
              className="p-3 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-200 text-white rounded-xl transition flex items-center justify-center shrink-0 shadow shadow-blue-100 disabled:shadow-none disabled:text-slate-400"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}
