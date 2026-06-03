import React from "react";
import { 
  Percent, 
  Award, 
  TrendingUp, 
  Target, 
  HelpCircle, 
  Sparkles
} from "lucide-react";
import { Dealer, Order, Product } from "../types";

interface SchemesDashboardProps {
  dealers: Dealer[];
  orders: Order[];
  products: Product[];
  activeDealerId?: string;
  onNavigateView?: (view: string) => void;
}

const SCHEME_ITEMS = [
  {
    id: "SCH-1",
    title: "Nutan Varsh Utsav (Putty Booster)",
    category: "Volume Multiplier",
    offer: "Get ₹25 per bag cashback on Wall Putty orders exceeding 400 total bags this month.",
    earned: 12500,
    currentSlab: "Silver Tier (₹12/bag)",
    nextSlab: "Gold Tier (₹25/bag)",
    currentSpend: 280, // bags
    targetMetric: 400, // bags
    projectedReward: "₹25,000",
    rankRequirement: "Exceed 400 Bags Total Shipment"
  },
  {
    id: "SCH-2",
    title: "Sovereign Gold Slab (Tile Adhesive TS-02)",
    category: "Value Threshold",
    offer: "A cumulative ₹35 cashback bonus on TS-02 adhesive shipments over ₹5,00,000 values.",
    earned: 45000,
    currentSlab: "Level II (₹25/bag)",
    nextSlab: "Elite Sovereign (₹45/bag)",
    currentSpend: 340000, // Rupees
    targetMetric: 500000, // Rupees
    projectedReward: "₹85,000 Payout",
    rankRequirement: "₹5,00,000 Invoice Settled"
  },
  {
    id: "SCH-3",
    title: "Acrylic Primer Super Advantage",
    category: "Introductory Launch",
    offer: "Earn extra 50 Loyalty Points per 20 Litre Pail ordered in Guwahati Circle.",
    earned: 6000,
    currentSlab: "Level I",
    nextSlab: "Super Advantage Level II",
    currentSpend: 15, // Pails
    targetMetric: 25, // Pails
    projectedReward: "8,500 Redeemable Points",
    rankRequirement: "25 Pails Standard Shipments"
  }
];

const LEADERBOARD_RANKING = [
  { rank: 1, name: "Dibrugarh Hardware Syndicate", volumeBags: 1850, points: 24500, slab: "Elite Platinum" },
  { rank: 2, name: "Gupta Paints & Co.", volumeBags: 1500, points: 21500, slab: "Gold Sovereign" },
  { rank: 3, name: "Kamakhya Traders", volumeBags: 1200, points: 18000, slab: "Gold Sovereign" },
  { rank: 4, name: "Royal Building Hardware", volumeBags: 940, points: 14200, slab: "Silver Star" },
  { rank: 5, name: "Brahmaputra Decorators", volumeBags: 620, points: 9800, slab: "Silver Star" }
];

export default function SchemesDashboard({ 
  dealers, 
  activeDealerId = "D01"
}: SchemesDashboardProps) {

  const activeDl = dealers.find(d => d.id === activeDealerId) || dealers[0];

  return (
    <div className="space-y-6 text-slate-800 font-sans">
      
      {/* 1. Schemes Welcoming Banner */}
      <div className="p-6 rounded-2xl bg-white border border-slate-205 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm select-none">
        <div>
          <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
            GoMax Active Incentive Schemes
          </span>
          <h2 className="text-sm font-black text-slate-950 mt-2 uppercase tracking-wide">Active Slabs & Cumulative Rebate Matrix</h2>
          <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
            Track multi-level volume achievements, dynamic slab progressions, pricing target gaps, and current circle leaderboard standings.
          </p>
        </div>

        <div className="flex gap-2.5 bg-slate-50 p-3.5 rounded-xl border border-slate-200 font-mono text-[11px] items-center text-left">
          <div>
            <span className="text-slate-400 block uppercase font-sans text-[8px] leading-none font-bold">Subscribed Partner Circle:</span>
            <span className="text-slate-800 font-bold">{activeDl?.name || "Gupta Paints"} (#2 Assam)</span>
          </div>
          <div className="h-6 w-[1.5px] bg-slate-200" />
          <div>
            <span className="text-slate-400 block uppercase font-sans text-[8px] leading-none font-bold">YTD Cash Back Benefit:</span>
            <span className="text-blue-700 font-black">₹1,18,500</span>
          </div>
        </div>
      </div>

      {/* 2. Top Cumulative Schemes Overview Widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-slate-400 text-xs font-bold uppercase font-mono">
            <span>Points Earned YTD</span>
            <Award className="h-4.5 w-4.5 text-orange-500" />
          </div>
          <span className="text-lg font-black text-slate-900 block font-mono">21,500 Points</span>
          <span className="text-[10px] text-slate-500 block leading-normal">Equivalent to approx <b className="text-blue-700 font-mono">₹32,250</b> extra trade discount.</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-slate-400 text-xs font-bold uppercase font-mono">
            <span>Slab Rebates Cleared</span>
            <Percent className="h-4.5 w-4.5 text-blue-600" />
          </div>
          <span className="text-lg font-black text-emerald-700 block font-mono">₹78,400 Cleared</span>
          <span className="text-[10px] text-slate-505 block leading-normal">Auto credited to active merchant ledgers directly.</span>
        </div>

        <div className="p-4 bg-white border border-slate-200 rounded-2xl space-y-2 shadow-sm">
          <div className="flex justify-between items-center text-slate-400 text-xs font-bold uppercase font-mono">
            <span>Target Volume Progress</span>
            <TrendingUp className="h-4.5 w-4.5 text-rose-500" />
          </div>
          <span className="text-lg font-black text-rose-600 block font-mono">78% Achieved</span>
          <span className="text-[10px] text-slate-505 block leading-normal">Add 120 Bags metric to unlock Guwahati Silver Elite!</span>
        </div>

      </div>

      {/* 3. Main schemes progress lists */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Active Schemes Tracker Col */}
        <div className="lg:col-span-8 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-sans select-none">
            <Target className="h-4.5 w-4.5 text-blue-600" />
            <span>Active Volume Scheme Milestones</span>
          </h3>

          {SCHEME_ITEMS.map((sch) => {
            const pct = Math.min(100, Math.round((sch.currentSpend / sch.targetMetric) * 100));
            const remaining = Math.max(0, sch.targetMetric - sch.currentSpend);

            return (
              <div 
                key={sch.id}
                className="p-5 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div className="space-y-1">
                    <span className="text-[8.5px] font-mono text-blue-700 bg-blue-50 border border-blue-150 px-2 py-0.5 rounded uppercase font-bold leading-none block w-fit">
                      {sch.category}
                    </span>
                    <h4 className="text-slate-950 text-sm font-black uppercase tracking-tight">{sch.title}</h4>
                    <p className="text-[11px] text-slate-500 font-sans pr-4 leading-relaxed font-medium">{sch.offer}</p>
                  </div>
                  
                  <div className="text-right whitespace-nowrap">
                    <span className="text-[9.5px] text-blue-700 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-lg font-mono font-black" title="Cash benefit currently generated">
                      Earned: ₹{sch.earned.toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                {/* Slabs breakdown details */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-3 px-4 rounded-xl bg-slate-50 border border-slate-202 font-mono text-[10.5px]">
                  <div>
                    <span className="text-slate-400 text-[8px] block leading-tight font-sans uppercase font-bold">Current Active Slab:</span>
                    <span className="text-slate-800 font-extrabold">{sch.currentSlab}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[8px] block leading-tight font-sans uppercase font-bold">Next Target Slab:</span>
                    <span className="text-blue-700 font-black">{sch.nextSlab}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[8px] block leading-tight font-sans uppercase font-bold">Volume Metric:</span>
                    <span className="text-slate-800 font-extrabold">{sch.currentSpend.toLocaleString()} / {sch.targetMetric.toLocaleString()}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[8px] block leading-tight font-sans uppercase font-bold">Cashback Reward:</span>
                    <span className="text-emerald-700 font-extrabold">{sch.projectedReward}</span>
                  </div>
                </div>

                {/* Progressive meter bar */}
                <div className="space-y-1.5 select-none">
                  <div className="flex justify-between items-center text-[10px] font-mono">
                    <span className="text-slate-400 font-bold">Target Gap Progress: <b className="text-blue-700">{pct}%</b></span>
                    {remaining > 0 ? (
                      <span className="text-rose-600 font-bold">Shortage: {remaining.toLocaleString()} more needed</span>
                    ) : (
                      <span className="text-emerald-600 font-black">✓ Slabs Locked Unlocked</span>
                    )}
                  </div>
                  
                  <div className="w-full bg-slate-100 border border-slate-200 h-2.5 rounded-full overflow-hidden flex shadow-inner">
                    <div 
                      className="bg-blue-600 h-full transition-all duration-500 rounded-full" 
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Leaderboard widget column */}
        <div className="lg:col-span-4 space-y-6">
          <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-sans select-none">
            <Award className="h-4.5 w-4.5 text-blue-600 animate-bounce" />
            <span>Assam Circle Leaderboard</span>
          </h3>

          <div className="p-5 bg-white border border-slate-200 rounded-2xl shadow-sm space-y-4">
            <p className="text-[10.5px] text-slate-505 leading-relaxed">
              Top volume lifters. Gupta Paints currently commands Rank #2. Climb to Rank #1 for exclusive circle distributor rebates.
            </p>

            <div className="space-y-2 select-none">
              {LEADERBOARD_RANKING.map((lead) => (
                <div 
                  key={lead.rank}
                  className={`p-3 rounded-xl border text-[11px] flex justify-between items-center transition ${
                    lead.rank === 2 
                      ? "bg-blue-50/80 border-blue-400 text-blue-900" 
                      : "bg-slate-50 border-slate-201 text-slate-700 hover:border-slate-300"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className={`font-mono h-5 w-5 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                      lead.rank === 1 
                        ? "bg-amber-100 text-amber-800 border border-amber-200" 
                        : lead.rank === 2 
                        ? "bg-blue-500 text-white font-extrabold" 
                        : "bg-slate-200 text-slate-755 font-bold"
                    }`}>
                      #{lead.rank}
                    </span>
                    <div className="font-sans">
                      <span className="font-bold block text-slate-900 leading-normal">{lead.name}</span>
                      <span className="text-[9px] text-slate-455 font-mono">{lead.slab}</span>
                    </div>
                  </div>

                  <div className="text-right font-mono text-[10.5px]">
                    <span className="font-extrabold text-slate-800 block">{lead.volumeBags.toLocaleString()} Bags</span>
                    <span className="text-[9px] text-[#2563eb] font-bold">{lead.points.toLocaleString()} pts</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-3 bg-slate-50 border border-slate-202 rounded-xl text-[9.5px] text-slate-500 font-mono leading-normal flex items-start gap-1.5">
              <HelpCircle className="h-4 w-4 text-slate-450 shrink-0 mt-0.5" />
              <span>Slabs locked are computed on the 3rd business day of every cycle in Guwahati ledger circles.</span>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
