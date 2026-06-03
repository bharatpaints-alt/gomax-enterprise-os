import React, { useState } from "react";
import { 
  Coins, 
  CheckCircle2, 
  Sparkles, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  PlusCircle, 
  ChevronRight, 
  FileText, 
  Award, 
  Bell, 
  Truck, 
  Clock, 
  Route, 
  CreditCard, 
  UserPlus, 
  ClipboardList, 
  ShieldCheck, 
  Percent, 
  MapPin, 
  XCircle, 
  HelpCircle, 
  Mic, 
  Map, 
  Lock,
  FolderLock,
  Phone,
  MessageSquare,
  Volume2,
  Calendar,
  ShoppingCart,
  Plus,
  RotateCcw,
  Calculator,
  Gift,
  AlertCircle
} from "lucide-react";
import { Dealer, Employee, Order, PaymentFeedItem, DailyTask, Notification, Product } from "../types";

interface RoleDashboardsProps {
  userRole: string;
  dealers: Dealer[];
  employees: Employee[];
  orders: Order[];
  payments: PaymentFeedItem[];
  tasks: DailyTask[];
  notifications: Notification[];
  onNavigateView: (view: string) => void;
  onAddPaymentClick: () => void;
  currentUserEmail?: string;
  products?: Product[];
  onAddOrder?: (order: any) => void;
  onRecordPayment?: (dealerId: string, amount: number, referenceNumber: string, mode: string, remarks?: string) => void;
  onAddDailyTask?: (task: DailyTask) => void;
  onUpdateTaskStatus?: (id: string, status: "Pending" | "In Progress" | "Completed" | "Missed", remarks: string) => void;
}

export default function RoleDashboards({
  userRole,
  dealers,
  employees,
  orders,
  payments,
  tasks,
  notifications,
  onNavigateView,
  onAddPaymentClick,
  products = [],
  onAddOrder,
  onRecordPayment,
  onAddDailyTask,
  onUpdateTaskStatus
}: RoleDashboardsProps) {

  const [dashboardSearch, setDashboardSearch] = useState("");
  const [showDetailedStats, setShowDetailedStats] = useState(false);

  // Guided wizard states for "Start My Day"
  const [showStartDayWizard, setShowStartDayWizard] = useState(false);
  const [wizardStep, setWizardStep] = useState(1);

  // Day plan form states
  const [showDayPlanForm, setShowDayPlanForm] = useState(false);
  const [selectedPlanDealer, setSelectedPlanDealer] = useState("");
  const [planPurpose, setPlanPurpose] = useState("Outstanding Collection");
  const [planExpectedOrder, setPlanExpectedOrder] = useState("50000");
  const [planExpectedCollection, setPlanExpectedCollection] = useState("85000");

  // Multi-day Planner State
  const [showWeekPlanner, setShowWeekPlanner] = useState(false);
  const [weekDaysVisits, setWeekDaysVisits] = useState({
    Monday: "D01",
    Tuesday: "D02",
    Wednesday: "D01",
    Thursday: "D03",
    Friday: "D02",
    Saturday: "D01"
  });

  // Welcome greeting logic per role
  const getWelcomeGreeting = () => {
    if (userRole === "Super Admin" || userRole === "Admin") {
      return { 
        name: "Sanjay Singhania", 
        roleDesc: "National Sales Administrator",
        phrase: "Good Morning Sanjay"
      };
    } else if (userRole === "Sales Manager") {
      return { 
        name: "Vikram Malhotra", 
        roleDesc: "Regional Sales Manager",
        phrase: "Good Morning Vikram" 
      };
    } else if (userRole === "Dealer") {
      return {
        name: "Suresh Gupta",
        roleDesc: "Gupta Paints & Co. (Partner)",
        phrase: "Good Morning Suresh"
      };
    } else {
      return {
        name: "Aryan Sharma",
        roleDesc: "Territory Sales Executive (TSM)",
        phrase: "Good Morning Aryan"
      };
    }
  };

  const greeting = getWelcomeGreeting();

  // Metric summaries
  const totalSalesToday = orders.reduce((acc, curr) => acc + curr.totalAmount, 0);
  const totalCollectedToday = payments.reduce((acc, curr) => acc + curr.amount, 0);
  const criticalDealersAtRisk = dealers.filter(d => d.riskScore > 75); 
  const currentWeekTasks = tasks.length;
  const completedTasks = tasks.filter(t => t.status === "Completed").length;

  return (
    <div className="space-y-6">
      
      {/* 1. TODAY'S OPERATING SYSTEM PRIORITIES PANEL */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 font-sans text-slate-800">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono font-bold tracking-wider text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded-lg border border-blue-150">
                {greeting.roleDesc}
              </span>
              <span className="text-[9px] font-mono text-emerald-600 font-bold">● SYSTEM DIRECT SYNC</span>
            </div>
            <h1 className="text-xl font-black text-slate-905 tracking-tight mt-1.5 font-sans">
              {greeting.phrase.toUpperCase()}
            </h1>
            <p className="text-[11px] text-slate-500 mt-0.5 font-medium leading-normal">Welcome to your GoMax OS workspace. Manage real-time dispatches, ledger statements, and active route logs.</p>
          </div>
          
          <div className="text-right flex flex-col items-start md:items-end w-full md:w-auto">
            <span className="text-[10px] text-slate-400 font-mono tracking-wider font-bold">CIRCULAR DISPATCH PROGRESS TODAY</span>
            <div className="flex items-center gap-2 mt-1.5 w-full md:w-auto">
              <div className="flex-1 md:w-32 bg-slate-100 border border-slate-200 h-2.5 rounded-lg overflow-hidden flex font-mono text-[8px] select-none shadow-inner">
                <div className="bg-emerald-600 h-full transition-all duration-300" style={{ width: "62%" }}></div>
              </div>
              <span className="text-xs font-mono font-bold text-emerald-700">[||||||||::-] 62%</span>
            </div>
          </div>
        </div>

        {/* Dynamic task action item prioritizer */}
        <div className="bg-slate-50 p-4 rounded-xl border border-slate-205">
          <h4 className="text-[10.5px] uppercase font-mono tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5 font-bold">
            <Sparkles className="h-4 w-4 text-orange-600 animate-pulse" />
            Today's Operating Priorities (Completed item advances monthly slab achievements)
          </h4>
          
          {userRole === "Dealer" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] select-none text-slate-700 font-medium">
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">1</span>
                <span>Place bulk order booking to reach <span className="text-blue-700 font-black">Gold Slab</span> tier (~150 bags shortage)</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">2</span>
                <span>Review dynamic net rate formulation sheets inside calculations engine</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">3</span>
                <span>Acknowledge cashbacks and coin loyalty rewards of <b className="text-orange-600 font-bold">₹78,400</b></span>
              </div>
              <div className="flex items-center gap-2.5 bg-white/60 p-2.5 rounded-xl border border-slate-150 opacity-60">
                <span className="font-mono bg-emerald-100 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">✓</span>
                <span className="text-slate-400 line-through">Reconcile oldest payment dues</span>
              </div>
            </div>
          ) : userRole === "Super Admin" || userRole === "Admin" || userRole === "Sales Manager" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] select-none text-slate-700 font-medium">
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">1</span>
                <span>Approve <b className="text-slate-800">2 brand new registered TSM dealers</b> in regional circle</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">2</span>
                <span>Review risky credit limits (Guwahati Royal has crossed limit by ₹10L)</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">3</span>
                <span>Review weak territory TSM itineraries & weekly goals</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white/60 p-2.5 rounded-xl border border-slate-150 opacity-60">
                <span className="font-mono bg-emerald-100 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">✓</span>
                <span className="text-slate-400 line-through">Publish monthly coupon rebate structure in product tables</span>
              </div>
            </div>
          ) : (
            // Executive TSM (Aryan Sharma Daily Priority Map)
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-[11px] select-none text-slate-700 font-medium">
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">1</span>
                <span>Collect pending outstanding cheque of <b className="text-emerald-750">₹85,000</b> from Gupta Paints</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">2</span>
                <span>Complete scheduled route visits on Guwahati center</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white p-2.5 rounded-xl border border-slate-200 hover:border-blue-300 transition shadow-xs">
                <span className="font-mono bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">3</span>
                <span>Book direct adhesive dispatch orders from Guwahati route hardware depots</span>
              </div>
              <div className="flex items-center gap-2.5 bg-white/60 p-2.5 rounded-xl border border-slate-150 opacity-60">
                <span className="font-mono bg-emerald-100 text-emerald-700 text-xs h-5 w-5 rounded-lg flex items-center justify-center font-bold">✓</span>
                <span className="text-slate-400 line-through">Perform morning route GPS attendance stamp check-in</span>
              </div>
            </div>
          )}
        </div>

        {/* 2. LARGE DYNAMIC QUICK LAUNCH ACTIONS */}
        <div>
          <h5 className="text-[10px] uppercase font-mono tracking-wider text-slate-400 mb-2 font-black select-none">Fast Dashboard Operations</h5>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {userRole === "Dealer" ? (
              <>
                <button 
                  onClick={() => onNavigateView("order-entry")} 
                  className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition shadow-sm active:scale-95"
                >
                  <PlusCircle className="h-4.5 w-4.5 stroke-[2px]" />
                  <span>Place New Order</span>
                </button>
                <button 
                  onClick={() => onNavigateView("calculator")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 shadow-xs"
                >
                  <Percent className="h-4.5 w-4.5 text-blue-600" />
                  <span>Check Net Rates</span>
                </button>
                <button 
                  onClick={() => onNavigateView("ledger")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 shadow-xs"
                >
                  <FileText className="h-4.5 w-4.5 text-blue-600" />
                  <span>Ledger statement</span>
                </button>
                <button 
                  onClick={onAddPaymentClick} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 shadow-xs"
                >
                  <Coins className="h-4.5 w-4.5 text-emerald-600" />
                  <span>Remit Payments</span>
                </button>
                <button 
                  onClick={() => onNavigateView("ai_assistant")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 shadow-xs col-span-2 sm:col-span-1"
                >
                  <Sparkles className="h-4.5 w-4.5 text-orange-600 animate-pulse" />
                  <span>Ask AI Assistant</span>
                </button>
              </>
            ) : userRole === "Super Admin" || userRole === "Admin" || userRole === "Sales Manager" ? (
              <>
                <button 
                  onClick={() => onNavigateView("rate-master")} 
                  className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition shadow-sm active:scale-95"
                >
                  <Lock className="h-4.5 w-4.5 stroke-[2px]" />
                  <span>Rate Master Config</span>
                </button>
                <button 
                  onClick={() => onNavigateView("collection")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Coins className="h-4.5 w-4.5 text-emerald-600" />
                  <span>Collections Vault</span>
                </button>
                <button 
                  onClick={() => onNavigateView("orders")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <FileText className="h-4.5 w-4.5 text-blue-600" />
                  <span>Dispatches Ledger</span>
                </button>
                <button 
                  onClick={() => onNavigateView("calculator")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Award className="h-4.5 w-4.5 text-orange-600" />
                  <span>Scheme Slab Matrix</span>
                </button>
                <button 
                  onClick={() => onNavigateView("ai_assistant")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 col-span-2 sm:col-span-1"
                >
                  <Sparkles className="h-4.5 w-4.5 text-orange-600 animate-pulse" />
                  <span>Admin AI Assistant</span>
                </button>
              </>
            ) : (
              // Employee TSM Mode
              <>
                <button 
                  onClick={() => {
                    setShowStartDayWizard(true);
                    setWizardStep(1);
                  }} 
                  className="p-3 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition shadow-sm active:scale-95"
                >
                  <Route className="h-4.5 w-4.5 stroke-[2px]" />
                  <span>Start My Day</span>
                </button>
                <button 
                  onClick={() => onNavigateView("order-entry")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <PlusCircle className="h-4.5 w-4.5 text-blue-650" />
                  <span>Add Dispatch Order</span>
                </button>
                <button 
                  onClick={onAddPaymentClick} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <Coins className="h-4.5 w-4.5 text-emerald-600" />
                  <span>Collect Payment</span>
                </button>
                <button 
                  onClick={() => setShowDayPlanForm(true)} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95"
                >
                  <ClipboardList className="h-4.5 w-4.5 text-orange-600" />
                  <span>Submit Day Plan</span>
                </button>
                <button 
                  onClick={() => onNavigateView("ai_assistant")} 
                  className="p-3 bg-white hover:bg-slate-50 border border-slate-200 hover:border-blue-500 text-slate-700 font-bold text-[10.5px] uppercase rounded-xl flex flex-col items-center justify-center gap-1.5 transition active:scale-95 col-span-2 sm:col-span-1"
                >
                  <Sparkles className="h-4.5 w-4.5 text-orange-600 animate-pulse" />
                  <span>AI Agent Presets</span>
                </button>
              </>
            )}
          </div>
        </div>

      </div>

      {/* RENDER EMPLOYEE GUIDED WIZARD POPUP MODAL (Start My Day Swiggy/Uber Route planner) */}
      {showStartDayWizard && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-md p-6 rounded-2xl space-y-4 shadow-xl relative font-sans text-slate-800">
            <button 
              onClick={() => setShowStartDayWizard(false)}
              className="absolute right-4 top-4 text-slate-400 hover:text-slate-800 text-xs font-mono font-bold"
            >
              [X] CLOSE
            </button>

            <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
              <Route className="h-5 w-5 text-blue-600" />
              <h3 className="font-extrabold text-sm uppercase text-slate-800 tracking-wider">Start My Day Wizard</h3>
              <span className="text-[9px] font-mono bg-blue-50 border border-blue-100 px-2 py-0.5 rounded text-blue-700 ml-auto font-bold">Step {wizardStep} of 4</span>
            </div>

            {wizardStep === 1 && (
              <div className="space-y-4">
                <span className="text-blue-700 text-[10px] font-mono uppercase block tracking-wider font-extrabold bg-blue-50 px-2 py-0.5 rounded w-fit">Step 1: Approve Active Route</span>
                <p className="text-xs text-slate-600 leading-normal font-medium">
                  Today's assigned territorial route is the <span className="text-slate-900 font-bold">Guwahati Central Circle</span>. It contains 3 planned merchant visits.
                </p>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] space-y-2 text-slate-700 font-medium">
                  <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span><span>Gupta Paints & Co. (11:30 AM)</span></div>
                  <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span><span>Brahmaputra Decorators (01:00 PM)</span></div>
                  <div className="flex items-center gap-1.5"><span className="h-1.5 w-1.5 rounded-full bg-blue-600"></span><span>Express Hardware Depot (03:30 PM)</span></div>
                </div>
                <button 
                  onClick={() => setWizardStep(2)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-[#fafafa] font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-sm shadow-blue-100"
                >
                  Confirm Route & Proceed
                </button>
              </div>
            )}

            {wizardStep === 2 && (
              <div className="space-y-4">
                <span className="text-orange-700 text-[10px] font-mono uppercase block tracking-wider font-extrabold bg-orange-55 px-2 py-0.5 rounded w-fit bg-orange-50">Step 2: Check Pending Collections</span>
                <p className="text-xs text-slate-600 leading-normal font-medium">
                  Suresh Gupta of Gupta Paints has a critical balance check of <span className="text-slate-900 font-bold">₹85,000</span> overdue today. Collect the check.
                </p>
                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-[11px] text-rose-700 font-medium leading-relaxed">
                  ⚠️ <b>Collection Alert:</b> Do not book further adhesive orders until this remittance is posted.
                </div>
                <div className="flex gap-2 font-bold text-xs uppercase tracking-wider">
                  <button 
                    onClick={() => {
                      onRecordPayment?.("D01", 85000, "REC-" + Date.now(), "Cheque", "Standard field collection");
                      alert("₹85,000 collection remitted into system!");
                      setWizardStep(3);
                    }}
                    className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl shadow-sm transition"
                  >
                    Post Payment Now
                  </button>
                  <button 
                    onClick={() => setWizardStep(3)}
                    className="py-2.5 px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
                  >
                    Skip to Step 3
                  </button>
                </div>
              </div>
            )}

            {wizardStep === 3 && (
              <div className="space-y-4">
                <span className="text-indigo-700 text-[10px] font-mono uppercase block tracking-wider font-extrabold bg-indigo-50 px-2 py-0.5 rounded w-fit">Step 3: Acknowledge Dealer Slabs Priority</span>
                <p className="text-xs text-slate-600 leading-normal font-medium">
                  Brahmaputra Decorators is only <span className="text-slate-900 font-bold">80 bags short</span> of reaching their Tier II Silver Slab incentive discount.
                </p>
                <div className="p-3 bg-blue-50/50 rounded-xl border border-blue-150 text-[11px] text-slate-650 leading-normal font-sans font-medium">
                  💡 <b>Propose Deal:</b> Tell them to buy 80 bags more of P10 adhesive to instantly shave <b>₹20 off</b> every bag of subsequent shipments.
                </div>
                <button 
                  onClick={() => setWizardStep(4)}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-sm"
                >
                  Acknowledge & Proceed
                </button>
              </div>
            )}

            {wizardStep === 4 && (
              <div className="space-y-4">
                <span className="text-emerald-700 text-[10px] font-mono uppercase block tracking-wider font-extrabold bg-emerald-50 px-2 py-0.5 rounded w-fit">Step 4: Start First Visit (GPS Stamp)</span>
                <p className="text-xs text-slate-600 leading-normal font-medium">
                  All priorities initialized in sales registry. Start GPS route tracking and begin navigation.
                </p>
                <div className="p-3 bg-slate-100 rounded-xl border border-slate-205 flex items-center justify-between text-xs text-slate-600 font-mono font-bold">
                  <span>GPS TARGET:</span>
                  <span className="font-extrabold text-slate-900">Gupta Paints (1.2 KM)</span>
                </div>
                <button 
                  onClick={() => {
                    onAddDailyTask?.({
                      id: "TK-RUN-" + Date.now(),
                      employeeId: "EMP01",
                      dealerId: "D01",
                      dealerName: "Gupta Paints",
                      taskType: "Outstanding Check",
                      expectedCollection: 85000,
                      expectedOrder: 50000,
                      visitTime: "11:30 AM",
                      priority: "High",
                      status: "Pending",
                      remarks: "Swiggy Route Priority Stamp",
                      date: new Date().toISOString().split('T')[0]
                    });
                    setShowStartDayWizard(false);
                    alert("Day started! A task has been dynamically posted to your active daily visit checklist.");
                  }}
                  className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-[#fafafa] font-extrabold text-[11px] uppercase tracking-wider rounded-xl transition shadow-sm"
                >
                  Start GPS & Navigation
                </button>
              </div>
            )}

          </div>
        </div>
      )}

            {/* DYNAMIC PUNCH DAY PLAN FORM DOCK */}
      {showDayPlanForm && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-slate-200 w-full max-w-sm p-6 rounded-2xl space-y-4 font-sans text-slate-800 shadow-2xl">
            <h3 className="font-extrabold text-sm uppercase tracking-wide text-slate-900 flex items-center gap-1.5 pb-2 border-b border-slate-100">
              <ClipboardList className="h-5 w-5 text-blue-600" />
              <span>Submit Daily action Plan</span>
            </h3>
            <p className="text-[11px] text-slate-500 font-medium font-sans">Specify today's plan details. The system generates an active visit task in your checklist.</p>

            <div className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Select Target Dealer</label>
                <select 
                  value={selectedPlanDealer}
                  onChange={(e) => setSelectedPlanDealer(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-205 p-3 rounded-xl text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                >
                  <option value="">-- Choose Partner --</option>
                  {dealers.map(d => (
                    <option key={d.id} value={d.name}>{d.name}</option>
                  ))}
                  <option value="Brahmaputra Decorators">Brahmaputra Decorators</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Planned Purpose</label>
                <input 
                  type="text" 
                  value={planPurpose} 
                  onChange={(e) => setPlanPurpose(e.target.value)}
                  placeholder="e.g. Regular site meet or collection"
                  className="w-full bg-slate-50 border border-slate-205 p-3 rounded-xl text-slate-800 font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Expected Order (₹)</label>
                  <input 
                    type="number" 
                    value={planExpectedOrder} 
                    onChange={(e) => setPlanExpectedOrder(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-205 p-3 rounded-xl text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[9px] text-slate-400 font-mono font-bold uppercase block">Expected Coll (₹)</label>
                  <input 
                    type="number" 
                    value={planExpectedCollection} 
                    onChange={(e) => setPlanExpectedCollection(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-205 p-3 rounded-xl text-slate-800 font-mono font-bold focus:outline-none focus:bg-white focus:border-blue-500 transition"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-3 text-[10.5px] font-bold uppercase tracking-wider font-sans">
              <button 
                type="button"
                onClick={() => setShowDayPlanForm(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition"
              >
                Cancel
              </button>
              <button 
                type="button"
                onClick={() => {
                  if (!selectedPlanDealer) {
                    alert("Please select a target dealer!");
                    return;
                  }
                  onAddDailyTask?.({
                    id: "TK-" + Date.now(),
                    employeeId: "EMP01",
                    dealerId: dealers.find(d => d.name === selectedPlanDealer)?.id || "D01",
                    dealerName: selectedPlanDealer,
                    taskType: planPurpose.toLowerCase().includes("collection") ? "Outstanding Check" : "Order Collection",
                    expectedCollection: Number(planExpectedCollection),
                    expectedOrder: Number(planExpectedOrder),
                    visitTime: "NextStop",
                    priority: "Medium",
                    status: "Pending",
                    remarks: `Day plan target`,
                    date: new Date().toISOString().split('T')[0]
                  });
                  setShowDayPlanForm(false);
                  alert(`Day plan submitted! Dynamic task initialized in dealer checklist.`);
                }}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition shadow-sm shadow-blue-100"
              >
                Generate Task
              </button>
            </div>
          </div>
        </div>
      )}


      {/* ROLE WISE BODY MODULES */}

      {/* RENDER CHOSEN ROLE DASHBOARD VIEWS OVERVIEW */}
      {(userRole === "Super Admin" || userRole === "Admin" || userRole === "Sales Manager") && (
        <AdminDashboardView 
          dealers={dealers}
          employees={employees}
          orders={orders}
          payments={payments}
          tasks={tasks}
          notifications={notifications}
          onNavigateView={onNavigateView}
          totalSalesToday={totalSalesToday}
          totalCollectedToday={totalCollectedToday}
          criticalDealersAtRisk={criticalDealersAtRisk}
          completedTasks={completedTasks}
          currentWeekTasks={currentWeekTasks}
          onAddPaymentClick={onAddPaymentClick}
        />
      )}

      {userRole === "Dealer" && (
        <DealerDashboardView 
          dealers={dealers}
          orders={orders}
          payments={payments}
          onNavigateView={onNavigateView}
          onAddPaymentClick={onAddPaymentClick}
        />
      )}

      {userRole !== "Super Admin" && userRole !== "Admin" && userRole !== "Sales Manager" && userRole !== "Dealer" && (
        <EmployeeDashboardView 
          dealers={dealers}
          orders={orders}
          payments={payments}
          tasks={tasks}
          employees={employees}
          products={products}
          onNavigateView={onNavigateView}
          totalSalesToday={totalSalesToday}
          totalCollectedToday={totalCollectedToday}
          onAddPaymentClick={onAddPaymentClick}
          showDetailedStats={showDetailedStats}
          setShowDetailedStats={setShowDetailedStats}
          onAddOrder={onAddOrder}
          onAddDailyTask={onAddDailyTask}
          onUpdateTaskStatus={onUpdateTaskStatus}
          showWeekPlanner={showWeekPlanner}
          setShowWeekPlanner={setShowWeekPlanner}
          weekDaysVisits={weekDaysVisits}
          setWeekDaysVisits={setWeekDaysVisits}
        />
      )}

    </div>
  );
}

// =================================================================
// 1. ADMIN CONTROL ROOM (GORGEOUSLY CLEAN OVERVIEW)
// =================================================================
interface AdminDashboardViewProps {
  dealers: Dealer[];
  employees: Employee[];
  orders: Order[];
  payments: PaymentFeedItem[];
  tasks: DailyTask[];
  notifications: Notification[];
  onNavigateView: (view: string) => void;
  totalSalesToday: number;
  totalCollectedToday: number;
  criticalDealersAtRisk: Dealer[];
  completedTasks: number;
  currentWeekTasks: number;
  onAddPaymentClick: () => void;
}
function AdminDashboardView({
  dealers,
  employees,
  orders,
  payments,
  tasks,
  notifications,
  onNavigateView,
  totalSalesToday,
  totalCollectedToday,
  criticalDealersAtRisk,
  completedTasks,
  currentWeekTasks,
  onAddPaymentClick
}: AdminDashboardViewProps) {
  
  const pendingPaymentsSum = dealers.reduce((acc, curr) => acc + curr.outstanding, 0);

  return (
    <div className="space-y-6">
      
      {/* 4 Cards Grid - Core Business Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 select-none font-sans">
        
        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:shadow transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Today's Sales Volume</span>
            <span className="text-lg font-black text-slate-900 block font-mono">₹{totalSalesToday.toLocaleString("en-IN")}</span>
            <span className="text-[10px] text-blue-600 font-medium block">MTD Quota: 85% completed</span>
          </div>
          <div className="h-10 w-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <TrendingUp className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:shadow transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Today's Receipts Recd</span>
            <span className="text-lg font-black text-emerald-600 block font-mono">₹{totalCollectedToday.toLocaleString("en-IN")}</span>
            <span className="text-[10px] text-emerald-600 font-medium block">Bank settlements reconciled</span>
          </div>
          <div className="h-10 w-10 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center justify-center text-emerald-600">
            <Coins className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:shadow transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Outstanding Due Pool</span>
            <span className="text-lg font-black text-red-600 block font-mono">₹{(pendingPaymentsSum / 10000000).toFixed(2)} Cr</span>
            <span className="text-[10px] text-rose-600 font-medium block">{criticalDealersAtRisk.length} High-risk accounts</span>
          </div>
          <div className="h-10 w-10 bg-rose-50 border border-rose-100 rounded-xl flex items-center justify-center text-rose-500">
            <AlertTriangle className="h-5 w-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200 flex items-center justify-between shadow-sm hover:shadow transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-wider block">TSM Task Progress</span>
            <span className="text-lg font-black text-indigo-950 block font-mono">{completedTasks}/{Math.max(5, currentWeekTasks)} Complete</span>
            <span className="text-[10px] text-slate-500 font-medium block">Guwahati territory route on track</span>
          </div>
          <div className="h-10 w-10 bg-blue-50 border border-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
        </div>

      </div>

      {/* Product Template Control Box (SUPER ADMIN RESTRICTION WARNER) */}
      <div className="bg-slate-50 border border-slate-200 p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 font-sans shadow-sm">
        <div className="space-y-1">
          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 uppercase font-mono tracking-wider">
            <FolderLock className="h-4.5 w-4.5 text-blue-600" />
            <span>Rate Master & Margin Regulations Control</span>
          </h4>
          <p className="text-[11.5px] text-slate-500 max-w-2xl leading-relaxed font-medium">
            Authorized Dealer List Prices (DLP), tax configuration keys, incentive cashbacks, and active schemes reside directly inside the protected Super Admin registry limits.
          </p>
        </div>
        <button 
          onClick={() => onNavigateView("rate-master")} 
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[9.5px] uppercase tracking-wider rounded-xl transition shadow shadow-blue-100 shrink-0 font-mono"
        >
          Product Rate Master
        </button>
      </div>

      {/* Live feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 font-sans">
        
        {/* Risk Overdue Card */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
              <AlertTriangle className="h-4.5 w-4.5 text-rose-500" />
              <span>Critical Account Risks</span>
            </h4>
            <span className="text-[8.5px] font-mono font-bold text-rose-600 bg-rose-50 border border-rose-150 px-2 py-0.5 rounded">DSO &gt; 45 Days limit</span>
          </div>

          <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
            {dealers.map(d => (
              <div key={d.id} className="p-3 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-150 flex justify-between items-center text-xs transition">
                <div>
                  <span className="font-bold text-slate-800 block">{d.name}</span>
                  <span className="text-[10px] text-slate-500 block font-mono mt-0.5">Location: {d.location} • DSO: {d.dso} Days • Risk score: <b>{d.riskScore ?? 72}/100</b></span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-rose-600 block font-mono">₹{d.outstanding.toLocaleString("en-IN")}</span>
                  <span className="text-[8px] tracking-wide bg-rose-50 border border-rose-200 text-rose-700 font-extrabold block uppercase mt-1 px-1.5 py-0.5 rounded max-w-max ml-auto">{d.paymentStatus}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live clearances Feed */}
        <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
          <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
              <Coins className="h-4.5 w-4.5 text-emerald-600" />
              <span>Recent Remittances Settled</span>
            </h4>
            <span className="text-[8.5px] font-mono font-bold text-emerald-750 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded uppercase tracking-wider">Cleared & Reconciled</span>
          </div>

          <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1 font-sans text-xs">
            {payments.slice(0, 4).map((pay) => (
              <div key={pay.id} className="p-3 bg-slate-50 hover:bg-slate-100/70 rounded-xl border border-slate-150 flex gap-2 justify-between items-center transition">
                <div>
                  <span className="font-bold text-slate-800 block">{pay.dealerName}</span>
                  <span className="text-[10px] text-slate-500 block font-mono mt-0.5 uppercase">{pay.mode} Gateway • Ref ID: <b>{pay.referenceNumber}</b></span>
                </div>
                <div className="text-right">
                  <span className="text-emerald-600 font-bold block font-mono">+₹{pay.amount.toLocaleString("en-IN")}</span>
                  <span className="text-[9.5px] text-slate-400 block font-sans mt-0.5">{new Date(pay.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
}

// =================================================================
// 2. EMPLOYEE DAILY WORK APP (MOBILE-FIRST OPERATING OS COMPANION)
// =================================================================
interface EmployeeDashboardPropsNew {
  dealers: Dealer[];
  orders: Order[];
  payments: PaymentFeedItem[];
  tasks: DailyTask[];
  employees: Employee[];
  products: Product[];
  onNavigateView: (view: string) => void;
  totalSalesToday: number;
  totalCollectedToday: number;
  onAddPaymentClick: () => void;
  showDetailedStats: boolean;
  setShowDetailedStats: (val: boolean) => void;
  onAddOrder?: (order: any) => void;
  onAddDailyTask?: (task: DailyTask) => void;
  onUpdateTaskStatus?: (id: string, status: "Pending" | "In Progress" | "Completed" | "Missed", remarks: string) => void;
  showWeekPlanner: boolean;
  setShowWeekPlanner: (val: boolean) => void;
  weekDaysVisits: Record<string, string>;
  setWeekDaysVisits: (val: any) => void;
}
function EmployeeDashboardView({
  dealers,
  orders,
  payments,
  tasks,
  employees,
  products,
  onNavigateView,
  onAddPaymentClick,
  showDetailedStats,
  setShowDetailedStats,
  onAddOrder,
  onAddDailyTask,
  onUpdateTaskStatus,
  showWeekPlanner,
  setShowWeekPlanner,
  weekDaysVisits,
  setWeekDaysVisits,
  totalCollectedToday
}: EmployeeDashboardPropsNew) {

  const completedTasks = tasks.filter(t => t.status === "Completed").length;

  // Attendance Punching Simulator state
  const [checkedIn, setCheckedIn] = useState(true);
  const [checkInTime, setCheckInTime] = useState("09:12 AM");

  // Advanced Speech order parser local state
  const [isRecording, setIsRecording] = useState(false);
  const [parsedOrderDraft, setParsedOrderDraft] = useState<any | null>(null);

  const activeEmployee = employees[0] || { name: "Aryan Sharma", monthlyTarget: 1500000, mtdSales: 1120000 };

  // AI Voice speech order entry parser logic
  const parseVoicePhraseCmd = (speechText: string) => {
    setIsRecording(true);
    setParsedOrderDraft(null);

    // Dynamic extraction simulation in 1200ms
    setTimeout(() => {
      setIsRecording(false);
      
      const lower = speechText.toLowerCase();

      // Extract dealer
      let dId = "D01";
      let dName = "Gupta Paints & Co.";
      if (lower.includes("sharma") || lower.includes("brahmaputra")) {
        dId = "D02";
        dName = "Brahmaputra Decorators";
      } else if (lower.includes("express") || lower.includes("hardware")) {
        dId = "D03";
        dName = "Express Hardware Depot";
      }

      // Extract products
      let pItem: any = products.find(p => p.isActive !== false) || products[0] || { name: "GoMax Gold Polymer Adhesive Bag", SKU: "GMX-GP-50", DLP: 460, gstPercent: 18 };
      if (lower.includes("star") || lower.includes("silver")) {
        pItem = products.find(p => p.name.toLowerCase().includes("silver")) || pItem;
      }

      // Extract Qty
      let parsedQty = 100;
      const qtyMatch = lower.match(/\b\d{2,3}\b/);
      if (qtyMatch) {
         parsedQty = Number(qtyMatch[0]);
      }

      // Standard invoice math
      const dlp = pItem.DLP;
      const taxrate = pItem.gstPercent ?? 18;
      const grossVal = dlp * parsedQty;
      const gstAmt = grossVal * (taxrate / 100);
      const computedTotalInvoice = Math.round(grossVal + gstAmt);

      setParsedOrderDraft({
        dealerId: dId,
        dealerName: dName,
        productName: pItem.name,
        sku: pItem.SKU,
        qty: parsedQty,
        dlp: dlp,
        totalVal: computedTotalInvoice,
        paymentTerms: lower.includes("15 days") ? "Net 15 credit" : "Cash on delivery",
        transcript: speechText
      });
    }, 1100);
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto font-sans text-slate-800">
      
      {/* Attendance & TSM HUD Info strip */}
      <div className="bg-white border border-slate-200 p-4.5 rounded-2xl flex justify-between items-center shadow-sm select-none">
        <div className="flex items-center gap-2">
          <div className="h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <span className="text-xs font-mono text-slate-600">
            Field Officer: <span className="text-slate-900 font-bold">{activeEmployee.name}</span> • Status: <b className={checkedIn ? "text-emerald-600" : "text-stone-400"}>{checkedIn ? "ACTIVE DUTY" : "OFF-DUTY"}</b>
          </span>
          {checkedIn && <span className="text-[10px] bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded font-mono font-bold">Punch-in: {checkInTime}</span>}
        </div>
        
        <button 
          type="button"
          onClick={() => {
            setCheckedIn(!checkedIn);
            if (!checkedIn) {
              setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
            }
          }}
          className={`px-3 py-1.5 font-mono text-[9px] uppercase font-black rounded-lg border transition-all ${
            checkedIn 
              ? "bg-slate-50 hover:bg-slate-100 text-rose-600 border-slate-200 hover:border-slate-300"
              : "bg-blue-600 text-white border-transparent hover:bg-blue-700 shadow-md shadow-blue-100"
          }`}
        >
          {checkedIn ? "Clock Out" : "Clock In"}
        </button>
      </div>

      {/* TODAY'S ACTIVE OPERATING TASKS PANEL (Uber-Style route map) */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 shadow-sm">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <div className="space-y-0.5">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
              <Route className="h-4.5 w-4.5 text-blue-600" />
              <span>Assigned Route visits (Guwahati Center)</span>
            </h4>
            <p className="text-[11px] text-slate-500 font-medium">Sequential stops: Complete current task to advance next visit checklist.</p>
          </div>
          <span className="text-[9px] font-mono font-bold bg-blue-50 border border-blue-100 px-2 py-0.5 rounded text-blue-700 uppercase tracking-wide">Live Route Map</span>
        </div>

        {/* Dynamic Timeline Checklists with complete states */}
        <div className="space-y-3 font-sans">
          
          {tasks.length === 0 ? (
            <div className="p-6 text-center text-slate-400 text-xs">
              🎉 No registered visits pending today! Submit a new <b>Day Plan</b> or tap quick action bar to generate route checklists.
            </div>
          ) : (
            tasks.map((tk, index) => (
              <div 
                key={tk.id} 
                className={`p-3.5 bg-slate-50 hover:bg-slate-100/70 rounded-xl border flex flex-col sm:flex-row justify-between sm:items-center gap-3 transition-all ${
                  tk.status === "Completed" ? "border-slate-100 opacity-60 bg-slate-50/40" : "border-slate-150"
                }`}
              >
                <div className="flex gap-3 text-xs">
                  <span className={`font-mono font-black h-5.5 w-5.5 rounded-full flex items-center justify-center shrink-0 text-[10px] ${
                    tk.status === "Completed" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" : "bg-blue-50 text-blue-600 border border-blue-100"
                  }`}>
                    {tk.status === "Completed" ? "✓" : index + 1}
                  </span>
                  <div>
                    <h5 className={`font-bold text-slate-800 leading-none ${tk.status === "Completed" ? "line-through text-slate-400" : ""}`}>{tk.dealerName}</h5>
                    <p className="text-[10px] text-slate-500 mt-1.5 font-medium">
                      Assignment: <b>{tk.taskType}</b> • Estimated Bill: <span className="text-blue-700 font-bold">₹{tk.expectedOrder.toLocaleString("en-IN")}</span>
                    </p>
                    {tk.remarks && <p className="text-[10px] text-slate-400 mt-1 font-mono italic">Notes: "{tk.remarks}"</p>}
                  </div>
                </div>
                
                <div className="flex items-center gap-3.5 justify-end text-right">
                  <span className="text-[8.5px] font-mono bg-white border border-slate-200 px-2 py-1 rounded text-slate-500 font-bold uppercase">{tk.visitTime}</span>
                  <button 
                    onClick={() => onUpdateTaskStatus?.(
                      tk.id, 
                      tk.status === "Completed" ? "Pending" : "Completed", 
                      tk.remarks || ""
                    )}
                    className={`inline-block font-sans rounded-lg px-3 py-1.5 text-[9px] uppercase font-extrabold transition-all border outline-none ${
                      tk.status === "Completed" 
                        ? "bg-slate-100 border-slate-200 text-slate-400 hover:bg-slate-200/50" 
                        : "bg-blue-600 hover:bg-blue-700 text-white border-transparent shadow shadow-blue-100 active:scale-95"
                    }`}
                  >
                    {tk.status === "Completed" ? "Undo visit" : "Close Stop"}
                  </button>
                </div>
              </div>
            ))
          )}

        </div>
      </div>

      {/* AI SUGGESTED NEXT ACTION CARD (NEON ALERT INSIDE COMPANION HOME) */}
      <div className="bg-orange-50 border border-orange-200 p-5 rounded-2xl flex items-start gap-3.5 shadow-sm select-none">
        <Sparkles className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
        <div className="space-y-1.5 flex-1 text-xs">
          <div className="flex justify-between items-center">
            <span className="text-orange-800 font-mono text-[9px] uppercase tracking-wider font-extrabold flex items-center gap-1.5 leading-none">
              ⚠️ Urgent Dispatch Warning
            </span>
            <span className="text-[8.5px] font-mono bg-orange-100 text-orange-850 px-1.5 py-0.5 rounded leading-none font-bold">PRIORITY COLLECT</span>
          </div>
          <p className="text-orange-950 leading-relaxed text-[11.5px] font-medium">
            <b>Gupta & Co. (Suresh Gupta)</b> is due today. They have <b>₹85,000</b> in cumulative invoice dues. Squeeze payment remittance first or get invoice deposit before booking new polymer bags.
          </p>
          <div className="flex flex-wrap gap-2 pt-2 font-mono text-[9px]">
            <a 
              href="tel:+919876543210" 
              className="px-3 py-1.5 bg-white border border-orange-200 uppercase rounded-full text-orange-900 hover:bg-orange-100 hover:border-orange-300 transition flex items-center gap-1 font-bold"
            >
              <Phone className="h-3 w-3 text-orange-600" />
              <span>Call Suresh</span>
            </a>
            <button 
              onClick={() => {
                alert("WhatsApp remittance template copied to clipboard! Send now.");
              }}
              className="px-3 py-1.5 bg-white border border-orange-200 uppercase rounded-full text-orange-900 hover:bg-orange-100 hover:border-orange-300 transition flex items-center gap-1 font-bold"
            >
              <MessageSquare className="h-3 w-3 text-emerald-600" />
              <span>WhatsApp Remind</span>
            </button>
            <button 
              onClick={() => {
                alert("Booking routing and target points initialized...");
              }}
              className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white uppercase rounded-full text-stone-200 transition flex items-center gap-1 font-extrabold shadow shadow-blue-100"
            >
              <MapPin className="h-3 w-3" />
              <span>Navigate Stop</span>
            </button>
          </div>
        </div>
      </div>

      {/* PREMIUM AI VOICE ORDER ENTRY PARSER (HANDLES ZERO TYPING IN THE FIELD) */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-4 font-sans shadow-sm">
        
        <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5 font-mono">
            <Mic className="h-4.5 w-4.5 text-blue-700 animate-pulse" />
            <span>AI Field Voice-Adhesive Copilot</span>
          </h4>
          <span className="text-[8px] font-mono bg-blue-50 border border-blue-100 text-blue-700 px-2 py-0.5 rounded font-black uppercase">Instant Dictation</span>
        </div>

        <p className="text-[11px] text-slate-500 leading-normal select-none font-medium">
          Zero typing required in high-traffic markets. Tap the micro trigger to simulate speaking, or pick a direct field dictation macro below to construct a bookable invoice draft immediately!
        </p>

        {/* Action controls */}
        <div className="flex items-center gap-3.5 justify-center py-2.5 select-none bg-slate-50 border border-slate-150 rounded-2xl p-4.5">
          <button 
            type="button"
            onClick={() => parseVoicePhraseCmd("Gupta Paints Suresh ji ordered 120 bags gold adhesive with Net 15 credit")}
            className={`h-11 w-11 rounded-full flex items-center justify-center transition-all ${
              isRecording 
                ? "bg-rose-600 text-white animate-pulse" 
                : "bg-blue-600 text-white hover:scale-105 shadow hover:bg-blue-700 shrink-0"
            }`}
          >
            <Mic className="h-5 w-5" />
          </button>
          
          <div className="text-xs">
            <span className="text-[8.5px] text-slate-400 font-mono block font-bold uppercase tracking-widest">Select voice macro templates:</span>
            <div className="flex flex-col gap-1.5 mt-1.5 text-left font-mono text-[9px]">
              <button 
                onClick={() => parseVoicePhraseCmd("Gupta Paints Suresh ji ordered 120 bags of Polymer, immediate cash terms approved")}
                className="text-blue-700 hover:text-blue-900 hover:underline block leading-none font-bold text-left"
              >
                1. "Gupta Paints Suresh ji ordered 120 bags..."
              </button>
              <button 
                onClick={() => parseVoicePhraseCmd("Brahmaputra adhesive order booking 200 bags of Star and terms 15 days")}
                className="text-blue-700 hover:text-blue-900 hover:underline block leading-none font-bold text-left"
              >
                2. "Brahmaputra adhesive order booking 200 bags..."
              </button>
            </div>
          </div>
        </div>

        {/* Dynamic parsed outcome review form */}
        {parsedOrderDraft ? (
          <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-3 font-sans text-xs shadow-sm">
            <div className="flex items-center gap-1.5 text-emerald-800 text-[9.5px] font-black uppercase tracking-wider font-mono">
              <CheckCircle2 className="h-4.5 w-4.5 shrink-0 stroke-[2.5px] text-emerald-600" />
              AI Voice Extraction Complete - Ready to Book
            </div>
            
            <p className="p-2.5 bg-white rounded-xl border border-emerald-100 text-[10.5px] text-slate-500 italic leading-relaxed">
              Transcript: "{parsedOrderDraft.transcript}"
            </p>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 pt-1 text-[11px]">
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Target Dealer:</span>
                <span className="text-slate-800 font-bold">{parsedOrderDraft.dealerName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Formulation:</span>
                <span className="text-blue-700 font-bold">{parsedOrderDraft.productName}</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Total Bags:</span>
                <span className="text-slate-800 font-bold">{parsedOrderDraft.qty} Bags</span>
              </div>
              <div className="flex justify-between py-1 border-b border-slate-100">
                <span className="text-slate-400">Estimated Total:</span>
                <span className="text-slate-800 font-bold">₹{parsedOrderDraft.totalVal.toLocaleString("en-IN")}</span>
              </div>
            </div>

            <div className="flex gap-2 pt-1 font-sans font-bold">
              <button
                type="button"
                onClick={() => {
                  onAddOrder?.({
                    dealerId: parsedOrderDraft.dealerId,
                    dealerName: parsedOrderDraft.dealerName,
                    product: parsedOrderDraft.productName,
                    sku: parsedOrderDraft.sku,
                    quantity: parsedOrderDraft.qty,
                    dlp: parsedOrderDraft.dlp,
                    discount: 10,
                    schemeBenefit: 20,
                    location: "Guwahati Centre",
                    paymentStatus: parsedOrderDraft.paymentTerms === "Cash on delivery" ? "Paid" : "Pending"
                  });
                  alert(`Voice order successfully added! Invoice value ₹${parsedOrderDraft.totalVal.toLocaleString("en-IN")} booked.`);
                  setParsedOrderDraft(null);
                }}
                className="flex-1 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] uppercase rounded-xl flex items-center justify-center gap-1.5 font-extrabold shadow shadow-blue-100"
              >
                <span>Confirm & Post Adhesive Order</span>
              </button>
              <button
                type="button"
                onClick={() => setParsedOrderDraft(null)}
                className="px-4.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-500 text-[10px] uppercase rounded-xl"
              >
                Discard
              </button>
            </div>
          </div>
        ) : isRecording ? (
          <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col items-center justify-center gap-2 text-center text-xs text-slate-500 font-mono animate-pulse">
            <Volume2 className="h-5 w-5 text-blue-600 animate-bounce" />
            <span>Analyzing dealer remark frequency. Mapping adhesive structure parameters...</span>
          </div>
        ) : null}

      </div>

      {/* WEEKLY ROUTE PLANNING BOARD */}
      <div className="bg-white border border-slate-200 p-5 rounded-2xl space-y-3 font-sans text-xs shadow-sm">
        <div className="flex justify-between items-center">
          <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
            <Calendar className="h-4.5 w-4.5 text-blue-600" />
            <span>Sovereign Territory Routine Matrix</span>
          </h4>
          <button 
            onClick={() => setShowWeekPlanner(!showWeekPlanner)}
            className="text-[9.5px] bg-blue-50 hover:bg-blue-100 border border-blue-100 text-blue-700 px-2.5 py-1 rounded-lg font-bold uppercase"
          >
            {showWeekPlanner ? "Close Matrix Grid" : "Open Schedule Matrix"}
          </button>
        </div>

        {showWeekPlanner && (
          <div className="space-y-4 pt-1.5 select-none font-sans">
            <p className="text-[10.5px] text-slate-500 leading-normal">
              Map out sequence route visits Monday–Saturday. The system dynamically populates field visit timetables once target dates arrive.
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs">
              {Object.entries(weekDaysVisits).map(([day, dealerId]) => (
                <div key={day} className="p-2.5 bg-slate-50 border border-slate-150 rounded-xl flex flex-col gap-1.5 text-[10.5px]">
                  <span className="text-[9px] text-blue-700 font-mono uppercase font-black">{day} Target Route</span>
                  <select
                    value={dealerId}
                    onChange={(e) => setWeekDaysVisits((prev: any) => ({ ...prev, [day]: e.target.value }))}
                    className="bg-white text-slate-800 border border-slate-200 p-1 rounded-lg text-[10.5px] font-bold focus:outline-none focus:border-blue-600"
                  >
                    {dealers.map(d => (
                      <option key={d.id} value={d.id}>{d.name}</option>
                    ))}
                  </select>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => {
                alert("Weekly planner successfully synchronized into regional logistics ledger! Daily tasks setup automated.");
              }}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white text-[10px] uppercase font-bold tracking-wider rounded-xl shadow shadow-blue-100"
            >
              Sync Weekly Planner State
            </button>
          </div>
        )}
      </div>

      {/* THREE ROW KPI DISPLAY & PRODUCTIVITY RATINGS */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 select-none font-sans">
        
        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs">
          <span className="block text-slate-400 text-[9px] uppercase font-mono font-bold leading-none">Completed Visits</span>
          <span className="text-md font-black text-slate-900 block mt-2">{completedTasks} stops logged</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs">
          <span className="block text-slate-400 text-[9px] uppercase font-mono font-bold leading-none">Outstanding Collected</span>
          <span className="text-md font-black text-emerald-600 block mt-2">₹{totalCollectedToday.toLocaleString("en-IN")}</span>
        </div>

        <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm text-xs col-span-2 sm:col-span-1">
          <div className="flex justify-between items-center">
            <span className="block text-slate-400 text-[9px] uppercase font-mono font-bold leading-none">Sales Rating</span>
            <span className="text-[8px] bg-blue-50 text-blue-700 px-1 font-extrabold uppercase rounded">GRADE A</span>
          </div>
          <span className="text-sm font-extrabold text-blue-700 block mt-2">Guwahati: 86% Score</span>
        </div>

      </div>

    </div>
  );
}

// =================================================================
// 3. DEALER SELF-SERVICE PORTAL (ASIAN PAINTS MYAWAAZ STYLE - GOMAX BRANDED)
// =================================================================
interface DealerDashboardProps {
  dealers: Dealer[];
  orders: Order[];
  payments: PaymentFeedItem[];
  onNavigateView: (view: string) => void;
  onAddPaymentClick: () => void;
}
function DealerDashboardView({
  dealers,
  orders,
  payments,
  onNavigateView,
  onAddPaymentClick
}: DealerDashboardProps) {
  
  // Suresh Gupta (Gupta Paints & Co. - Master Reference Profile)
  const dInfo = (dealers.find(d => d.id === "D01") || dealers[0]) as Dealer;
  
  const currentSlabSpend = 850000;
  const targetSlabLimit = 1000000;
  const nextSlabGap = targetSlabLimit - currentSlabSpend;
  const progressPercentRatio = Math.round((currentSlabSpend / targetSlabLimit) * 100);

  // Repeat Previous Order utility
  const [repeatStatus, setRepeatStatus] = useState(false);
  const triggerRepeatOrder = () => {
    setRepeatStatus(true);
    setTimeout(() => {
      setRepeatStatus(false);
      alert("Success! Placed a copy of Order #GMX-9941 to GoMax Sales Registry. Track it in Orders.");
    }, 1200);
  };

  return (
    <div className="space-y-6 text-slate-800">
      
      {/* Prime Corporate Greeting Strip */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl text-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 left-0 w-2 h-full bg-blue-600" />
        <div className="pl-2.5">
          <span className="text-[10px] uppercase font-mono bg-orange-50 border border-orange-200 text-orange-700 font-extrabold px-2.5 py-1 rounded-lg tracking-widest leading-none block max-w-max">
            Premier Partner Portal
          </span>
          <h3 className="text-xl font-black mt-2 uppercase flex items-center gap-2 text-slate-900">
            Welcome, {dInfo.name} 👋
          </h3>
          <p className="text-xs text-slate-505 mt-1">
            Registered Partner ID: <span className="font-mono font-bold text-blue-700">DL-88902G</span> • Territory: Guwahati South • Profile: <span className="font-bold text-amber-600">STAR ELITE DISTRIBUTOR</span>
          </p>
        </div>
        <div className="text-left md:text-right border-l-4 md:border-l-0 md:border-r-4 border-orange-500 pl-4 md:pl-0 md:pr-4">
          <span className="text-[10px] text-slate-400 block uppercase font-mono font-bold">Unclaimed Incentive Points</span>
          <span className="text-xl font-black text-blue-700 font-mono block mt-0.5">₹78,400 MTD</span>
        </div>
      </div>

      {/* 8 BUSINESS-CRITICAL TOP KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 select-none font-sans">
        
        {/* Card 1: Outstanding Amount */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider font-mono">1. Outstanding Dues</span>
          <span className="text-lg font-black text-rose-600 font-mono block mt-1.5">₹{dInfo.outstanding.toLocaleString("en-IN")}</span>
          <span className="text-[9.5px] text-rose-500 font-semibold block mt-1">⚠️ Payment due: 12 days</span>
        </div>

        {/* Card 2: Credit Limit */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-300 font-bold block uppercase tracking-wider font-mono">2. Credit Limit</span>
          <span className="text-lg font-extrabold text-slate-700 font-mono block mt-1.5">₹{dInfo.creditLimit.toLocaleString("en-IN")}</span>
          <span className="text-[9.5px] text-slate-400 block mt-1">Allocated ledger limits</span>
        </div>

        {/* Card 3: Available Credit */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-300 font-bold block uppercase tracking-wider font-mono">3. Available Bal</span>
          <span className="text-lg font-black text-emerald-600 font-mono block mt-1.5">₹{(dInfo.creditLimit - dInfo.outstanding).toLocaleString("en-IN")}</span>
          <span className="text-[9.5px] text-emerald-600 font-semibold block mt-1">✓ Clear for immediate dispatch</span>
        </div>

        {/* Card 4: Pending Orders */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-305 font-bold block uppercase tracking-wider font-mono">4. Pending Orders</span>
          <span className="text-lg font-extrabold text-slate-800 font-mono block mt-1.5">2 dispatches</span>
          <span className="text-[9.5px] text-blue-600 font-medium block mt-1">In dispatch compilation</span>
        </div>

        {/* Card 5: Current Scheme */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-305 font-bold block uppercase tracking-wider font-mono">5. Applied Campaign</span>
          <span className="text-xs font-black text-blue-700 truncate block mt-2 leading-none">Monsoon Gold Slabs</span>
          <span className="text-[9.5px] text-amber-600 block font-semibold mt-1">Sovereign bracket near</span>
        </div>

        {/* Card 6: Rewards Earned */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-305 font-bold block uppercase tracking-wider font-mono">6. Accumulated Points</span>
          <span className="text-lg font-black text-orange-600 font-mono block mt-1.5">32,500 pts</span>
          <span className="text-[9.5px] text-slate-400 block mt-1">Value: ₹32,500 rebate</span>
        </div>

        {/* Card 7: Last Order */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-305 font-bold block uppercase tracking-wider font-mono">7. Historical Order</span>
          <span className="text-sm font-bold text-slate-850 block mt-1.5 truncate">₹1,85,000 booked</span>
          <span className="text-[9.5px] text-slate-400 block mt-1">Inv #GMX-9941 • 26 May</span>
        </div>

        {/* Card 8: Delivery Status */}
        <div className="p-4 bg-white rounded-2xl border border-slate-205 shadow-sm transition hover:shadow-md hover:border-slate-300">
          <span className="text-[10px] text-slate-305 font-bold block uppercase tracking-wider font-mono">8. Shipment Status</span>
          <span className="text-xs font-black text-orange-600 uppercase block mt-2 leading-none animate-pulse">🚚 In Transit</span>
          <span className="text-[9.5px] text-slate-400 block mt-1">Scheduled: Today (AS-01-HC)</span>
        </div>

      </div>

      {/* 8 DEDICATED QUICK ACTION BUTTONS */}
      <div className="space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Ecosystem Quick Controls</h4>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
          
          {/* Action 1: Place Order */}
          <button 
            onClick={() => onNavigateView("products")}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <ShoppingCart className="h-5 w-5 text-blue-650 group-hover:text-white transition" />
            <span>Place Order</span>
          </button>

          {/* Action 2: Repeat Last Order */}
          <button 
            type="button"
            onClick={triggerRepeatOrder}
            disabled={repeatStatus}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm disabled:opacity-50"
          >
            <RotateCcw className={`h-5 w-5 text-blue-650 group-hover:text-white transition ${repeatStatus ? 'animate-spin' : ''}`} />
            <span>{repeatStatus ? "Booking..." : "Repeat Order"}</span>
          </button>

          {/* Action 3: Check Ledger */}
          <button 
            onClick={() => onNavigateView("ledger")}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <FileText className="h-5 w-5 text-blue-650 group-hover:text-white transition" />
            <span>Check Ledger</span>
          </button>

          {/* Action 4: Net Rate Calculator */}
          <button 
            onClick={() => onNavigateView("schemes")}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <Calculator className="h-5 w-5 text-blue-650 group-hover:text-white transition" />
            <span>Scheme Calculator</span>
          </button>

          {/* Action 5: Rewards */}
          <button 
            onClick={() => onNavigateView("schemes")}
            className="p-3.5 bg-orange-50/30 hover:bg-orange-600 hover:text-white border border-orange-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <Gift className="h-5 w-5 text-orange-600 group-hover:text-white transition" />
            <span>Rewards Progress</span>
          </button>

          {/* Action 6: Track Shipment */}
          <button 
            onClick={() => onNavigateView("delivery")}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <Truck className="h-5 w-5 text-blue-650 group-hover:text-white transition" />
            <span>Track Delivery</span>
          </button>

          {/* Action 7: Raise Complaint */}
          <button 
            onClick={() => onNavigateView("support")}
            className="p-3.5 bg-orange-50/30 hover:bg-orange-600 hover:text-white border border-orange-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <HelpCircle className="h-5 w-5 text-orange-600 group-hover:text-white transition" />
            <span>File Dispute</span>
          </button>

          {/* Action 8: AI Helper */}
          <button 
            onClick={() => onNavigateView("ai_assistant")}
            className="p-3.5 bg-blue-50/50 hover:bg-blue-600 hover:text-white border border-blue-100 rounded-xl text-slate-800 font-bold text-xs flex flex-col items-center justify-center text-center gap-2 transition active:scale-95 group shadow-sm"
          >
            <Sparkles className="h-5 w-5 text-purple-600 group-hover:text-white transition animate-bounce" />
            <span>AI Bot Companion</span>
          </button>

        </div>
      </div>

      {/* DYNAMIC MONSOON SCHEME PROGRESS TRACKER */}
      <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-4 shadow-sm select-none">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center text-xs gap-1.5">
          <span className="text-blue-700 font-mono font-black uppercase text-[10.5px]">Monsoon Dhamaka Scheme Reward Tracker</span>
          <span className="text-slate-500 font-mono">Current Cumulative Purchases: <b className="text-slate-800">₹{currentSlabSpend.toLocaleString("en-IN")}</b> / <b>₹{targetSlabLimit.toLocaleString("en-IN")}</b></span>
        </div>

        <div className="w-full bg-slate-100 border border-slate-205 h-3 rounded-full overflow-hidden">
          <div 
            className="bg-orange-550 h-full rounded-full transition-all duration-300" 
            style={{ width: `${progressPercentRatio}%`, backgroundColor: '#ff6b00' }}
          />
        </div>

        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-xl text-xs text-slate-755 leading-relaxed font-sans flex items-start gap-2.5">
          <Award className="h-5 w-5 text-orange-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-bold text-slate-900">🔥 Almost there Suresh! You need just ₹{nextSlabGap.toLocaleString("en-IN")} more to achieve the premium Target Slab.</p>
            <p className="text-[11.5px] text-slate-550 mt-1">Succeeding unlocks an immediate <b>₹25.00 cash back discount</b> on every bag of GoMax Gold and Silver adhesive dispatches.</p>
          </div>
        </div>
      </div>

      {/* RECENT STATEMENT OF BANK REMITTANCES RECONCILED */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex justify-between items-center bg-slate-50">
          <h3 className="text-xs font-bold text-slate-800 uppercase tracking-wider font-mono">Recent Bank Remittances Reconciled</h3>
          <span className="text-[9.5px] bg-emerald-50 border border-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded uppercase font-bold tracking-wider font-mono">Real-Time Sync</span>
        </div>

        <div className="overflow-x-auto text-xs text-left">
          <table className="w-full text-left text-slate-600">
            <thead className="bg-slate-50 text-[10px] text-slate-400 uppercase font-mono border-b border-slate-100">
              <tr>
                <th className="p-4 font-bold">Inward Reference</th>
                <th className="p-4 font-bold text-center">Reference Slip</th>
                <th className="p-4 font-bold text-center">Settlement Method</th>
                <th className="p-4 font-bold text-right">Cleared Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {payments.slice(0, 3).map((pay) => (
                <tr key={pay.id} className="hover:bg-slate-50/50 transition">
                  <td className="p-4">
                    <div className="font-bold text-slate-800">Gupta Paints Receipt</div>
                    <div className="text-[10px] text-slate-400 font-mono mt-0.5">{new Date(pay.timestamp).toLocaleString("en-IN")}</div>
                  </td>
                  <td className="p-4 text-center font-mono text-slate-600">{pay.referenceNumber}</td>
                  <td className="p-4 text-center">
                    <span className="bg-blue-50 text-blue-850 font-medium px-2 py-0.5 rounded text-[10px] border border-blue-105 uppercase">
                      {pay.mode}
                    </span>
                  </td>
                  <td className="p-4 text-right font-bold text-emerald-600 font-mono">+₹{pay.amount.toLocaleString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
