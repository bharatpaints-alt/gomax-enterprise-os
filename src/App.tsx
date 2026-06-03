import React, { useState, useEffect } from "react";
import { 
  Building2, 
  Coins, 
  CheckCircle2, 
  FolderLock, 
  Activity, 
  AlertTriangle,
  Sparkles,
  RefreshCw,
  HelpCircle,
  FileText,
  User,
  Bell,
  CheckCircle,
  ArrowLeft,
  Search
} from "lucide-react";

import { 
  Dealer, 
  PaymentFeedItem, 
  UserRole, 
  Employee, 
  Order, 
  LedgerEntry, 
  DailyTask, 
  ReturnRequest, 
  Notification,
  WeeklyPlan,
  Product
} from "./types";

import { 
  INITIAL_DEALERS, 
  INITIAL_PAYMENTS, 
  PRODUCTS, 
  INITIAL_EMPLOYEES, 
  INITIAL_ORDERS, 
  INITIAL_LEDGERS, 
  INITIAL_TASKS, 
  INITIAL_RETURNS, 
  INITIAL_NOTIFICATIONS 
} from "./data";

import Sidebar from "./components/Sidebar";
import CollectionVaultKpis from "./components/CollectionVaultKpis";
import AgingAnalyticsCards from "./components/AgingAnalyticsCards";
import DealersTable from "./components/DealersTable";
import LivePaymentFeed from "./components/LivePaymentFeed";
import WhatsAppBroadcastSystem from "./components/WhatsAppBroadcastSystem";
import AIInsightsAgent from "./components/AIInsightsAgent";
import SchemeCalculator from "./components/SchemeCalculator";

// New modules
import DealerOnboarding from "./components/DealerOnboarding";
import EmployeeOnboarding from "./components/EmployeeOnboarding";
import OrdersHistory from "./components/OrdersHistory";
import DealerLedgerView from "./components/DealerLedgerView";
import WeeklyPlanView from "./components/WeeklyPlanView";
import DailyTasksView from "./components/DailyTasksView";
import GpsTrackerView from "./components/GpsTrackerView";
import NotificationsCenter from "./components/NotificationsCenter";
import ProductReturnLog from "./components/ProductReturnLog";
import DealerPortalSuite from "./components/DealerPortalSuite";

// Premium Enterprise CRM modules
import RoleDashboards from "./components/RoleDashboards";
import OrderEntryForm from "./components/OrderEntryForm";
import ProductRateMaster from "./components/ProductRateMaster";
import GuidedDemoTour from "./components/GuidedDemoTour";

import ProductCatalog from "./components/ProductCatalog";
import SchemesDashboard from "./components/SchemesDashboard";
import RewardsDashboard from "./components/RewardsDashboard";
import ReportsCenter from "./components/ReportsCenter";
import SupportCenter from "./components/SupportCenter";
import AiAssistantPage from "./components/AiAssistantPage";
import SettingsPage from "./components/SettingsPage";
import LoginPage from "./components/LoginPage";
import { useAuth } from "./components/AuthContext";

import InventoryDashboard from "./components/InventoryDashboard";
import DeliveryTracking from "./components/DeliveryTracking";

const isAuthorizedForView = (role: UserRole, view: string): boolean => {
  if (role === "Super Admin" || role === "Admin") {
    return true; // Admins/Super Admins have universal master access
  }

  // Sales Manager (Manager) Role Restrictions
  if (role === "Sales Manager") {
    const restrictedForManager = ["onboard-employee", "settings"];
    if (restrictedForManager.includes(view)) {
      return false;
    }
    return true;
  }

  // TSM/Field Employee Role Restrictions
  if (role === "TSM" || role === "Field Employee" || role === "ESM") {
    const restrictedForEmployee = ["rate-master", "onboard-employee", "settings"];
    if (restrictedForEmployee.includes(view)) {
      return false;
    }
    return true;
  }

  // Retailer Dealer Partner Role Restrictions
  if (role === "Dealer") {
    const allowedForDealer = [
      "dashboard",
      "orders",
      "ledger",
      "calculator",
      "products",
      "schemes",
      "rewards",
      "support",
      "ai_assistant",
      "notify",
      "dealer-portal"
    ];
    return allowedForDealer.includes(view);
  }

  return true;
};

export default function App() {
  const [activeView, setActiveView] = useState("dashboard");
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [dealers, setDealers] = useState<Dealer[]>(INITIAL_DEALERS);
  const [payments, setPayments] = useState<PaymentFeedItem[]>(INITIAL_PAYMENTS);
  const [selectedBucket, setSelectedBucket] = useState<"all" | "current" | "delayed" | "atRisk" | "critical">("all");
  
  // Sync state with dynamic Auth Context
  const { user: authUser, logout: authLogout } = useAuth();

  // Custom states matching operational parameters
  const [userRole, setUserRole] = useState<UserRole>("Super Admin");
  const [currentUser, setCurrentUser] = useState<{ id: string; name: string; username: string; role: UserRole } | null>(null);
  const [activeDealerId, setActiveDealerId] = useState<string>("D01");

  useEffect(() => {
    if (authUser) {
      setCurrentUser(authUser);
      setUserRole(authUser.role);
      if (authUser.role === "Dealer") {
        setActiveDealerId("D01");
      }
    } else {
      setCurrentUser(null);
    }
  }, [authUser]);

  const [discountSlabs, setDiscountSlabs] = useState([
    { min: 0, max: 50000, discountPercent: 12 },
    { min: 50001, max: 100000, discountPercent: 14 },
    { min: 100001, max: 250000, discountPercent: 16 },
    { min: 250001, max: 999999999, discountPercent: 18 }
  ]);

  const [logisticsRates, setLogisticsRates] = useState<Record<string, number>>({
    "Punjab": 1.0,
    "Uttarakhand": 1.5,
    "Jammu": 2.5,
    "Guwahati Centre": 0.5,
    "Shillong Expressway": 0.8,
    "Silchar Industrial Area": 1.2
  });

  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [ledgers, setLedgers] = useState<Record<string, LedgerEntry[]>>(INITIAL_LEDGERS);
  const [tasks, setTasks] = useState<DailyTask[]>(INITIAL_TASKS);
  const [returns, setReturns] = useState<ReturnRequest[]>(INITIAL_RETURNS);
  const [notifications, setNotifications] = useState<Notification[]>(INITIAL_NOTIFICATIONS);

  // Stores preselected dealer when transitioning from grid clicks
  const [preselectedDealer, setPreselectedDealer] = useState<Dealer | null>(null);
  
  // Server connectivity states
  const [hasApiKey, setHasApiKey] = useState(false);
  const [isCheckingServer, setIsCheckingServer] = useState(true);

  // Verify server credentials on boot
  useEffect(() => {
    async function checkServerHealth() {
      try {
        const res = await fetch("/api/health");
        const data = await res.json();
        setHasApiKey(data.hasApiKey);
      } catch (e) {
        console.error("Health check failure:", e);
        setHasApiKey(false); // fallback defaults
      } finally {
        setIsCheckingServer(false);
      }
    }
    checkServerHealth();
  }, []);

  // Handle switching views cleanly when changing roles
  useEffect(() => {
    setActiveView("dashboard");
  }, [userRole]);

  // Record payment receipts
  const handleRecordPayment = (dealerId: string, amount: number, mode: string) => {
    setDealers((prevDealers) => 
      prevDealers.map((d) => {
        if (d.id !== dealerId) return d;

        const updatedOutstanding = Math.max(0, d.outstanding - amount);
        
        // Nested aging balance clearing algorithm (oldest debt paid first)
        let remaining = amount;
        const updatedAging = { ...d.aging };

        if (remaining > 0 && d.outstanding > 0) {
          if (remaining > 0 && updatedAging.critical > 0) {
            const paid = Math.min(remaining, updatedAging.critical);
            updatedAging.critical -= paid;
            remaining -= paid;
          }
          if (remaining > 0 && updatedAging.atRisk > 0) {
            const paid = Math.min(remaining, updatedAging.atRisk);
            updatedAging.atRisk -= paid;
            remaining -= paid;
          }
          if (remaining > 0 && updatedAging.delayed > 0) {
            const paid = Math.min(remaining, updatedAging.delayed);
            updatedAging.delayed -= paid;
            remaining -= paid;
          }
          if (remaining > 0 && updatedAging.current > 0) {
            const paid = Math.min(remaining, updatedAging.current);
            updatedAging.current -= paid;
            remaining -= paid;
          }
        }

        let updatedStatus = d.paymentStatus;
        let riskScore = d.riskScore;

        if (updatedOutstanding === 0) {
          updatedStatus = "On Track";
          riskScore = Math.round(riskScore * 0.2); // major decrease
        } else if (updatedAging.critical > 0) {
          updatedStatus = "Critical";
          riskScore = Math.round(Math.max(riskScore, 85));
        } else if (updatedAging.atRisk > 0 || updatedAging.delayed > 0) {
          updatedStatus = "Delayed";
          riskScore = Math.max(30, Math.min(65, riskScore));
        } else {
          updatedStatus = "On Track";
          riskScore = 20;
        }

        return {
          ...d,
          outstanding: updatedOutstanding,
          aging: updatedAging,
          paymentStatus: updatedStatus,
          riskScore: Math.min(100, riskScore),
          lastPayment: {
            amount,
            date: new Date().toISOString().split("T")[0],
            type: mode
          }
        };
      })
    );

    // Dynamic ledger update for active statement ledger views
    const ref = `${mode}${Math.floor(1000000 + Math.random() * 9000000)}`;
    const dObj = dealers.find(d => d.id === dealerId);
    if (dObj) {
      const currentLedger = ledgers[dealerId] || [];
      const previousBal = currentLedger.length > 0 ? currentLedger[currentLedger.length - 1].balance : dObj.outstanding;
      const newLedgerLine: LedgerEntry = {
        id: `L-TX-${Date.now()}`,
        date: new Date().toISOString().split("T")[0],
        description: `Ref: ${mode} payment clearance`,
        type: "Payment",
        referenceNo: ref,
        debit: 0,
        credit: amount,
        balance: Math.max(0, previousBal - amount)
      };
      setLedgers(prev => ({
        ...prev,
        [dealerId]: [...currentLedger, newLedgerLine]
      }));
    }

    // Append payment logs dynamically
    const dealerName = dealers.find((dl) => dl.id === dealerId)?.name || "Unknown Dealer";
    const newPayment: PaymentFeedItem = {
      id: `TX-${Date.now()}`,
      dealerName,
      amount,
      mode: mode as any,
      timestamp: new Date().toISOString(),
      referenceNumber: ref,
      status: "Cleared"
    };

    setPayments((prev) => [newPayment, ...prev]);

    // Push notification system feed
    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `Remittance Posted: ${dealerName}`,
      message: `Received direct payment of ₹${amount.toLocaleString("en-IN")} via ${mode}. Clearances logged into regional finance ledger.`,
      category: "Payment",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "low"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  const handleAddPayment = (rawPayment: Omit<PaymentFeedItem, "id" | "timestamp">) => {
    const targetDealer = dealers.find((d) => d.name === rawPayment.dealerName);
    if (targetDealer) {
      handleRecordPayment(targetDealer.id, rawPayment.amount, rawPayment.mode);
    }
  };

  const handleUpdateNotes = (dealerId: string, updatedNotes: string) => {
    setDealers((prevDealers) => 
      prevDealers.map((d) => d.id === dealerId ? { ...d, notes: updatedNotes } : d)
    );
  };

  const handleTriggerWhatsAppTab = (targetDealer: Dealer) => {
    setPreselectedDealer(targetDealer);
    setActiveView("broadcast"); // redirect to message hub
  };

  const handleApplyRebatePayment = (dealerId: string, finalSettlement: number) => {
    const dealer = dealers.find((dl) => dl.id === dealerId);
    if (!dealer) return;

    // Apply settlement closeouts
    handleRecordPayment(dealerId, dealer.outstanding, "RTGS");
  };

  // 1. ADD NEW DEALER HANDLER
  const handleAddNewDealer = (newDealerData: Omit<Dealer, "id" | "outstanding" | "dso" | "riskScore" | "aging" | "lastPayment" | "paymentStatus" | "disputedAmount"> & { openingBalance: number }) => {
    const newId = `D0${dealers.length + 1}`;
    const newDealer: Dealer = {
      id: newId,
      name: newDealerData.name,
      owner: newDealerData.owner,
      phone: newDealerData.phone,
      location: newDealerData.location,
      outstanding: newDealerData.openingBalance,
      dso: 30,
      riskScore: 25,
      creditLimit: newDealerData.creditLimit,
      aging: {
        current: newDealerData.openingBalance,
        delayed: 0,
        atRisk: 0,
        critical: 0,
        overdue90: 0
      },
      lastPayment: {
        amount: 0,
        date: "None",
        type: "None"
      },
      paymentStatus: "On Track",
      disputedAmount: 0,
      notes: newDealerData.notes,
      isInsured: newDealerData.isInsured,
      gstIn: newDealerData.gstIn,
      productInterest: newDealerData.productInterest,
      onboardingStatus: "Approved",
      openingBalance: newDealerData.openingBalance
    };

    setDealers(prev => [...prev, newDealer]);

    // Create opening Balance ledger statement line
    const openingLedger: LedgerEntry = {
      id: `L-TX-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      description: "Opening business outstanding setup",
      type: "Opening",
      referenceNo: "OPEN-2026",
      debit: newDealerData.openingBalance,
      credit: 0,
      balance: newDealerData.openingBalance
    };
    setLedgers(prev => ({
      ...prev,
      [newId]: [openingLedger]
    }));

    // Trigger notification
    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `New Dealer Approved: ${newDealerData.name}`,
      message: `Enrolled under ${newDealerData.location}. Financial credit limit of ₹${newDealerData.creditLimit.toLocaleString("en-IN")} authorized.`,
      category: "Onboarding",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "medium"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // 2. ADD NEW EMPLOYEE HANDLER
  const handleAddNewEmployee = (newEmpData: Omit<Employee, "id" | "mtdSales" | "ytdSales" | "assignedDealerIds">) => {
    const newId = `EMP0${employees.length + 1}`;
    const newEmp: Employee = {
      id: newId,
      ...newEmpData,
      mtdSales: 0,
      ytdSales: 0,
      assignedDealerIds: []
    };
    setEmployees(prev => [...prev, newEmp]);

    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `Staff Authorized: ${newEmpData.name}`,
      message: `Assigned as ${newEmpData.designation} under ${newEmpData.territory}. Commencing target cycle tracking.`,
      category: "Onboarding",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "low"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // 3. POST NEW ORDER INVOICE HANDLER
  const handleAddNewOrder = (newOrderData: any) => {
    const isArrayInput = Array.isArray(newOrderData);
    const items = isArrayInput ? newOrderData : [newOrderData];
    if (items.length === 0) return;

    const series = Math.floor(4405 + Math.random() * 900);
    const invoiceNo = `GMX-26-${series}`;
    const dateToday = new Date().toISOString().split("T")[0];
    const taxRate = 0.18; // 18% standard India GST on construction putty and coating binders

    let totalInvoiceBillValue = 0;
    const newOrdersToAdd: Order[] = [];
    const dealerId = items[0].dealerId;
    const dealerName = items[0].dealerName;
    const descriptions: string[] = [];

    items.forEach((item: any, index: number) => {
      const orderId = `ORD-00${orders.length + 1 + index}-${Math.floor(Math.random() * 1000)}`;
      const rawTotalUnitCost = item.quantity * item.dlp;
      
      const baseDiscountValue = rawTotalUnitCost * (item.discount / 100);
      const slabRebateValue = item.quantity * item.schemeBenefit;
      const logisticsValue = item.logisticsCost || 0; // passed per item row, or 0
      
      const taxableIncome = Math.max(0, rawTotalUnitCost - baseDiscountValue - slabRebateValue + logisticsValue);
      const gstValue = taxableIncome * taxRate;
      const finalBillValue = taxableIncome + gstValue;

      const netRateResult = item.quantity > 0 ? (taxableIncome / item.quantity) : item.dlp;

      const newOrder: Order = {
        id: orderId,
        invoiceNo: item.invoiceNo || invoiceNo,
        date: dateToday,
        dealerId: item.dealerId,
        dealerName: item.dealerName,
        product: item.product,
        sku: item.sku,
        quantity: item.quantity,
        dlp: item.dlp,
        discount: item.discount,
        schemeBenefit: item.schemeBenefit,
        netRate: Number(netRateResult.toFixed(2)),
        gst: Math.round(gstValue),
        totalAmount: Math.round(finalBillValue),
        paymentStatus: "Pending",
        employeeId: item.employeeId || "EMP01",
        location: item.location || "Regional Depot"
      };

      newOrdersToAdd.push(newOrder);
      totalInvoiceBillValue += Math.round(finalBillValue);
      descriptions.push(`${item.quantity} Bags ${item.product}`);
    });

    setOrders(prev => [...newOrdersToAdd, ...prev]);

    // Update active outstanding in dealer indices
    setDealers(prev => prev.map((d) => {
      if (d.id !== dealerId) return d;
      return {
        ...d,
        outstanding: d.outstanding + totalInvoiceBillValue,
        aging: {
          ...d.aging,
          current: d.aging.current + totalInvoiceBillValue
        }
      };
    }));

    // Update statement ledger lines
    const currentLedger = ledgers[dealerId] || [];
    const previousBal = currentLedger.length > 0 ? currentLedger[currentLedger.length - 1].balance : 0;
    
    // Construct single clean ledger description for multiple SKUs or single SKU
    const ledgerDesc = isArrayInput 
      ? `Invoice dispatch [Multi-SKU]: ${descriptions.join(" + ")}`
      : `Invoice dispatch: ${items[0].product}`;

    const newLedgerLine: LedgerEntry = {
      id: `L-TX-${Date.now()}`,
      date: dateToday,
      description: ledgerDesc,
      type: "Invoice",
      referenceNo: isArrayInput ? invoiceNo : (items[0].invoiceNo || invoiceNo),
      debit: totalInvoiceBillValue,
      credit: 0,
      balance: previousBal + totalInvoiceBillValue
    };

    setLedgers(prev => ({
      ...prev,
      [dealerId]: [...(prev[dealerId] || []), newLedgerLine]
    }));

    // Register notification
    const finalInvoiceNo = isArrayInput ? invoiceNo : (items[0].invoiceNo || invoiceNo);
    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `Material Dispatched: ${finalInvoiceNo}`,
      message: isArrayInput
        ? `Billed ${items.length} materials under Multi-SKU dispatch to ${dealerName}. Invoice Total: ₹${totalInvoiceBillValue.toLocaleString("en-IN")}.`
        : `Billed ${items[0].quantity} bags of ${items[0].product} to ${dealerName}. Billed outstanding ₹${totalInvoiceBillValue.toLocaleString("en-IN")}.`,
      category: "Order",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "low"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // 4. LOG PRODUCT RETURN DISPATCH HANDLER
  const handleAddNewReturn = (rawRet: Omit<ReturnRequest, "id" | "approvalStatus" | "creditNoteStatus" | "returnDate">) => {
    const newId = `RTN-${Date.now().toString().substring(10)}`;
    const newClaim: ReturnRequest = {
      id: newId,
      returnDate: new Date().toISOString().split("T")[0],
      approvalStatus: "Pending",
      creditNoteStatus: "Pending",
      ...rawRet
    };
    setReturns(prev => [newClaim, ...prev]);

    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `Goods return claim filed`,
      message: `${rawRet.dealerName} loaded goods retraction application for ${rawRet.quantity} bags representing transit failures limit.`,
      category: "Return",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "medium"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // Approve and generate Credit Note adjustment
  const handleApproveReturnClaim = (claimId: string, approve: boolean) => {
    setReturns(prev => prev.map((ret) => {
      if (ret.id !== claimId) return ret;
      
      const nextStatus = approve ? "Approved" as const : "Rejected" as const;
      const creditStatus = approve ? "Issued" as const : "None" as const;

      if (approve) {
        // Find product base list price and deduct it from ledger
        const p = products.find(prod => prod.name === ret.product) || products[0];
        const taxRate = 1.18; // 18% inclusive GST returned credits
        const refundCreditAmt = Math.round(ret.quantity * p.DLP * taxRate);

        // adjust dealer outstanding
        setDealers(prevD => prevD.map(dl => {
          if (dl.id !== ret.dealerId) return dl;
          return {
            ...dl,
            outstanding: Math.max(0, dl.outstanding - refundCreditAmt)
          };
        }));

        // issue Credit Note into dynamic ledger Statement
        const currentLed = ledgers[ret.dealerId] || [];
        const prevBal = currentLed.length > 0 ? currentLed[currentLed.length - 1].balance : 0;
        const cnRef = `CN-RE-${claimId}`;
        const cnLedger: LedgerEntry = {
          id: `L-TX-${Date.now()}`,
          date: new Date().toISOString().split("T")[0],
          description: `Disaster stock inspection rebate: ${ret.product}`,
          type: "Credit Note",
          referenceNo: cnRef,
          debit: 0,
          credit: refundCreditAmt,
          balance: Math.max(0, prevBal - refundCreditAmt)
        };

        setLedgers(lPrev => ({
          ...lPrev,
          [ret.dealerId]: [...currentLed, cnLedger]
        }));

        // issue notification
        const newNotif: Notification = {
          id: `N-${Date.now()}`,
          title: `Credit Note Approved: ${cnRef}`,
          message: `Issued dynamic refund of ₹${refundCreditAmt.toLocaleString("en-IN")} to ${ret.dealerName} statement over verified damage claims.`,
          category: "Return",
          timestamp: new Date().toISOString(),
          read: false,
          alertLevel: "medium"
        };
        setTimeout(() => setNotifications(prevN => [newNotif, ...prevN]), 50);
      }

      return {
        ...ret,
        approvalStatus: nextStatus,
        creditNoteStatus: creditStatus
      };
    }));
  };

  // 5. REGISTER WEEKLY PLAN VISIT DISPATCHES
  const handleAddWeeklyPlan = (plan: Omit<WeeklyPlan, "id">) => {
    // Generate Daily visits task vectors automatically
    const newTasksList: DailyTask[] = plan.plannedVisits.map((visit, idx) => {
      const dl = dealers.find(d => d.id === visit.dealerId) || dealers[0];
      return {
        id: `TSK-PLAN-${idx}-${Date.now()}`,
        employeeId: plan.employeeId,
        dealerId: visit.dealerId,
        dealerName: dl.name,
        taskType: "Visit",
        expectedCollection: Math.round(dl.outstanding * 0.1), // suggest 10% outstanding collection
        expectedOrder: 150000,
        visitTime: "10:30 AM",
        priority: "Medium" as const,
        status: "Pending" as const,
        remarks: visit.purpose,
        date: new Date().toISOString().split("T")[0]
      };
    });

    setTasks(prev => [...newTasksList, ...prev]);

    // Push notification trigger
    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: `Field Route Scheduled`,
      message: `Submitted planning itinerary for week ${plan.weekRange}. Created ${plan.plannedVisits.length} daily task tickets.`,
      category: "Task",
      timestamp: new Date().toISOString(),
      read: false,
      alertLevel: "low"
    };
    setNotifications(prev => [newNotif, ...prev]);
  };

  // 6. UPDATE DAILY TASK STATUS
  const handleUpdateTaskStatus = (taskId: string, status: DailyTask["status"], remarks: string) => {
    setTasks(prev => prev.map((tsk) => {
      if (tsk.id !== taskId) return tsk;

      // Also trigger collection remittance logs when a recovery task is marked completed
      if (status === "Completed" && tsk.expectedCollection > 0) {
        setTimeout(() => handleRecordPayment(tsk.dealerId, tsk.expectedCollection, "UPI"), 50);
      }

      return {
        ...tsk,
        status,
        remarks: remarks || tsk.remarks
      };
    }));
  };

  // 7. NOTIFICATIONS ACTIONS
  const handleMarkNotifAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const handleClearNotifications = () => {
    setNotifications([]);
  };


  // Setup dynamic contextual indicators
  const totalOutstandingInt = dealers.reduce((acc, curr) => acc + curr.outstanding, 0);
  const formattedOutstandingStr = `₹${(totalOutstandingInt / 10000000).toFixed(4)} Crore`;
  const weightedDso = Math.round(dealers.reduce((acc, curr) => acc + curr.dso, 0) / (dealers.length || 1));

  const collectionSummary = {
    totalOutstanding: formattedOutstandingStr,
    averageDso: weightedDso,
    riskCoverage: "84%",
    badDebtRatio: "1.2%"
  };

  const activeLoggedInDealer = dealers.find(d => d.id === activeDealerId) || dealers[0];

  // Live unified search and quick command panel
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSearchDealers = searchQuery 
    ? dealers.filter(d => d.name.toLowerCase().includes(searchQuery.toLowerCase()) || d.location.toLowerCase().includes(searchQuery.toLowerCase())) 
    : [];
  const filteredSearchEmployees = searchQuery 
    ? employees.filter(e => e.name.toLowerCase().includes(searchQuery.toLowerCase()) || e.designation.toLowerCase().includes(searchQuery.toLowerCase())) 
    : [];
  const filteredSearchInvoices = searchQuery
    ? orders.filter(o => o.invoiceNo.toLowerCase().includes(searchQuery.toLowerCase()) || o.dealerName.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
  const filteredSearchProducts = searchQuery
    ? products.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.SKU.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
  const SCHEMES_DATABASE = [
    { title: "Tier III Gold Elite Scheme", detail: "₹35 cashback/bag for 500+ bags volume", category: "Tile Adhesive" },
    { title: "Tier II Silver Premium Scheme", detail: "₹20 cashback/bag for 250+ bags volume", category: "Tile Adhesive" },
    { title: "Tier I Bronze Starter Scheme", detail: "₹10 cashback/bag for 100+ bags volume", category: "Tile Adhesive" },
    { title: "Nutan Varsh Utsav Putty Scheme", detail: "₹25 cashback/bag on dynamic putty bookings", category: "Wall Putty" }
  ];
  const filteredSearchSchemes = searchQuery
    ? SCHEMES_DATABASE.filter(s => s.title.toLowerCase().includes(searchQuery.toLowerCase()) || s.detail.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
  const DIRECT_DELIVERIES_DB = [
    { id: "DSP-001", courier: "Gati Cargo Logi", tracking: "GT-77291039", driver: "Ram Singh Chandel", dest: "Guwahati Centre", status: "In Transit" },
    { id: "DSP-002", courier: "BlueDart Express", tracking: "BD-90088120", driver: "Gagan Sharma", dest: "Brahmaputra Decorators", status: "Delivered" },
    { id: "DSP-003", courier: "SafeExpress Ltd", tracking: "SF-44018221", driver: "Dhiraj Phukan", dest: "Kamakhya Traders", status: "Placed" }
  ];
  const filteredSearchDeliveries = searchQuery
    ? DIRECT_DELIVERIES_DB.filter(d => d.courier.toLowerCase().includes(searchQuery.toLowerCase()) || d.tracking.toLowerCase().includes(searchQuery.toLowerCase()) || d.driver.toLowerCase().includes(searchQuery.toLowerCase()) || d.dest.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];
  const COMPLAINTS_DB = [
    { id: "CMP-4412", dealer: "Gupta Paints", category: "Pricing Slab Dispute", remark: "GST ledger rebate invoice calculation issue" },
    { id: "CMP-4415", dealer: "Brahmaputra Decorators", category: "Packaging Damage", remark: "Transit failure - torn adhesive bag outer layers" }
  ];
  const filteredSearchComplaints = searchQuery
    ? COMPLAINTS_DB.filter(c => c.dealer.toLowerCase().includes(searchQuery.toLowerCase()) || c.category.toLowerCase().includes(searchQuery.toLowerCase()) || c.remark.toLowerCase().includes(searchQuery.toLowerCase()))
    : [];

  if (!currentUser) {
    return (
      <LoginPage 
        onLoginSuccess={(user) => {
          setCurrentUser(user);
          setUserRole(user.role);
          if (user.role === "Dealer") {
            setActiveDealerId("D01");
          }
        }} 
      />
    );
  }

  return (
    <div className="flex h-screen bg-brand-bg text-slate-800 overflow-hidden font-sans select-none relative">
      
      {/* Floating guided vocal tutorial engine layer */}
      <GuidedDemoTour 
        activeRole={userRole} 
        currentView={activeView}
        onNavigateView={setActiveView} 
        onSwitchRole={(r) => {
          setUserRole(r);
          setActiveView("dashboard");
        }} 
      />

      {/* 1. Sidebar Section */}
      <Sidebar 
        activeView={activeView} 
        setActiveView={(v) => {
          setActiveView(v);
          setPreselectedDealer(null); // delete preselected caching
        }} 
        hasApiKey={hasApiKey} 
        userRole={userRole}
        notificationCount={notifications.filter(n => !n.read).length}
        currentUser={currentUser}
        onLogout={() => {
          authLogout();
          setCurrentUser(null);
        }}
      />

      {/* 2. Main content container */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto bg-brand-bg">
        
        {/* Top bar with role selection */}
        <header className="border-b border-slate-200 flex flex-col xl:flex-row xl:items-center justify-between px-6 py-4.5 bg-white shadow-sm gap-4 shrink-0 select-none">
          
          {/* Logo & Role Identity */}
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-blue-600 rounded-xl flex items-center justify-center font-black text-white text-md shadow-md shadow-blue-100">
              G
            </div>
            <div>
              <div className="flex items-center gap-1.5 matches-baseline">
                <span className="text-[13px] font-extrabold tracking-tight text-slate-900 uppercase leading-none">
                  GoMax OS
                </span>
                <span className="text-[9px] font-mono font-bold bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded uppercase tracking-wide leading-none">
                  {userRole}
                </span>
              </div>
              <p className="text-[10px] text-slate-400 mt-1 font-sans">
                {activeView === "dashboard" && "Central Operations Priority Hub"}
                {activeView === "rate-master" && "Base Rate & Margin Regulations"}
                {activeView === "order-entry" && "Order Billing Registry"}
                {activeView === "collection" && "Outstanding Collections Desk"}
                {activeView === "orders" && "Real-Time Booking Logs"}
                {activeView === "ledger" && "Statement Ledgers Audit workspace"}
                {activeView === "calculator" && "Slab calculator & Invoice generator"}
                {activeView === "weekly" && "TSM Itinerary Planner"}
                {activeView === "tasks" && "Assigned Route Timelines"}
                {activeView === "gps" && "Presence-GPS & Clock Systems"}
                {activeView === "returns" && "Returns & Replacement Logbook"}
                {activeView === "broadcast" && "Instant Dealer AI Broadcast"}
                {activeView === "insights" && "Core AI Optimization Engine"}
                {activeView === "notify" && "Corporate Bulletin Broadcast"}
                {activeView === "onboard-dealer" && "Add Corporate Dealer Profile"}
                {activeView === "onboard-employee" && "Add New Territory Manager"}
                {activeView === "inventory" && "Primary Warehouse Inventory"}
                {activeView === "delivery" && "Transport Logistics Dispatch board"}
              </p>
            </div>
          </div>

          {/* Center Column: Global Search */}
          <div className="flex-1 max-w-md mx-auto w-full relative">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Search dealers, TSM field staff, active invoices, formulation SKUs..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-3 pr-10 py-2 rounded-full bg-slate-100 hover:bg-slate-200/50 border border-slate-200 focus:border-blue-600 focus:bg-white text-slate-800 text-xs placeholder-slate-400 transition focus:ring-2 focus:ring-blue-100 outline-none"
              />
              {searchQuery ? (
                <button 
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-2.5 text-[10px] text-slate-400 hover:text-slate-800 font-mono font-bold"
                >
                  Clear
                </button>
              ) : (
                <Search className="h-3.5 w-3.5 text-slate-400 absolute right-3 top-2.5" />
              )}
            </div>

            {/* Dynamic Search Dropdown Result Box */}
            {searchQuery && (
              <div className="absolute left-0 right-0 mt-2 bg-white border border-slate-200 rounded-2xl shadow-xl z-50 max-h-96 overflow-y-auto p-4 space-y-4 text-xs">
                {filteredSearchDealers.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-blue-700 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Registered Dealers ({filteredSearchDealers.length})</span>
                    {filteredSearchDealers.map(d => (
                      <div 
                        key={d.id} 
                        onClick={() => {
                          setActiveView("ledger");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{d.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{d.location} • Outstanding: <b>₹{d.outstanding.toLocaleString("en-IN")}</b> | Status: {d.paymentStatus}</span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchEmployees.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-teal-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">TSM / Field Crew ({filteredSearchEmployees.length})</span>
                    {filteredSearchEmployees.map(e => (
                      <div 
                        key={e.id}
                        onClick={() => {
                          setActiveView("tasks");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{e.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">{e.designation} • Territory: {e.territory} | Rating: {e.rating ?? "4.5"}/5</span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchInvoices.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-amber-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Active Order Invoices ({filteredSearchInvoices.length})</span>
                    {filteredSearchInvoices.map(invoice => (
                      <div 
                        key={invoice.id}
                        onClick={() => {
                          setActiveView("orders");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{invoice.invoiceNo} • {invoice.dealerName}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Dispatched: {invoice.date} • Total Net Rate: <b>₹{invoice.totalAmount.toLocaleString("en-IN")}</b></span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchProducts.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-indigo-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Formulation Products ({filteredSearchProducts.length})</span>
                    {filteredSearchProducts.map(p => (
                      <div 
                        key={p.id}
                        onClick={() => {
                          setActiveView("products");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold uppercase">{p.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Pack Size: {p.SKU} • List Price DLP: <b>₹{p.DLP}</b> per bag • Base Discount: {p.baseDiscount}%</span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchSchemes.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-orange-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Sovereign Schemes ({filteredSearchSchemes.length})</span>
                    {filteredSearchSchemes.map((s, i) => (
                      <div 
                        key={i}
                        onClick={() => {
                          setActiveView("calculator");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{s.title}</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Slab Condition: {s.detail} • Product category: {s.category}</span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchDeliveries.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-violet-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Direct Consignments ({filteredSearchDeliveries.length})</span>
                    {filteredSearchDeliveries.map(d => (
                      <div 
                        key={d.id}
                        onClick={() => {
                          setActiveView("delivery");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{d.id} ({d.courier})</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Destination: {d.dest} • Courier Driver: {d.driver} | Location status: <b>{d.status}</b></span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchComplaints.length > 0 && (
                  <div>
                    <span className="text-[9px] font-mono font-bold text-rose-600 uppercase tracking-widest block border-b border-slate-100 pb-1 mb-1.5">Dealer Redressal Claims ({filteredSearchComplaints.length})</span>
                    {filteredSearchComplaints.map(c => (
                      <div 
                        key={c.id}
                        onClick={() => {
                          setActiveView("support");
                          setSearchQuery("");
                        }}
                        className="py-1.5 px-2 hover:bg-slate-50 rounded-lg cursor-pointer transition border border-transparent hover:border-slate-100"
                      >
                        <span className="text-slate-850 block font-bold">{c.category} ({c.id})</span>
                        <span className="text-[10px] text-slate-400 font-mono block mt-0.5">Dealer: {c.dealer} • Remark Issue: {c.remark}</span>
                      </div>
                    ))}
                  </div>
                )}

                {filteredSearchDealers.length === 0 && 
                 filteredSearchEmployees.length === 0 && 
                 filteredSearchInvoices.length === 0 && 
                 filteredSearchProducts.length === 0 &&
                 filteredSearchSchemes.length === 0 &&
                 filteredSearchDeliveries.length === 0 &&
                 filteredSearchComplaints.length === 0 && (
                  <div className="p-4 text-slate-400 text-center text-[10.5px]">
                    No matched GoMax OS enterprise entity registered for "{searchQuery}"
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Right Column: Actions & Role Panel */}
          <div className="flex flex-wrap items-center gap-3.5">
            
            {/* Direct logged sub dealer dropdown simulator */}
            {userRole === "Dealer" && (
              <div className="flex items-center gap-1.5 text-xs text-slate-600 bg-slate-50 border border-slate-200 py-1 px-2.5 rounded-full">
                <span className="text-[9px] text-slate-400 uppercase font-mono font-bold">Act:</span>
                <select
                  value={activeDealerId}
                  onChange={(e) => setActiveDealerId(e.target.value)}
                  className="bg-transparent border-none text-slate-800 font-bold focus:outline-none cursor-pointer text-xs"
                >
                  {dealers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>
            )}

            {/* DYNAMIC PREMIUM ROLE SWITCHER BAR */}
            <div className="flex items-center gap-1 bg-slate-100 border border-slate-200 px-1.5 py-1 rounded-full text-[10px] select-none shadow-sm">
              <span className="text-[8px] font-mono text-slate-400 uppercase px-1.5 font-bold select-none">Quick Role:</span>
              {[
                { r: "Super Admin", label: "Admin" },
                { r: "Sales Manager", label: "Manager" },
                { r: "TSM", label: "Employee" },
                { r: "Dealer", label: "Dealer" }
              ].map((pill) => (
                <button
                  key={pill.r}
                  onClick={() => {
                    setUserRole(pill.r as UserRole);
                    setActiveView("dashboard");
                  }}
                  className={`px-2.5 py-1 rounded-full text-[8.5px] font-bold transition-all uppercase leading-none ${
                    userRole === pill.r 
                      ? "bg-blue-600 text-white shadow shadow-blue-200" 
                      : "text-slate-500 hover:text-slate-800 hover:bg-slate-200/30"
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>

            {/* Notification Bell Badge */}
            <button
              onClick={() => setActiveView("notify")}
              className="relative p-2 rounded-full border border-slate-200 hover:bg-slate-50 text-slate-600 hover:text-slate-900 transition flex items-center justify-center shrink-0"
              aria-label="Bulletin notifications"
            >
              <Bell className="h-4.5 w-4.5" />
              {notifications.filter(n => !n.read).length > 0 && (
                <span className="absolute -top-1 -right-1 h-4.5 w-4.5 bg-orange-600 text-white text-[9px] font-black rounded-full flex items-center justify-center border-2 border-white leading-none">
                  {notifications.filter(n => !n.read).length}
                </span>
              )}
            </button>

            {/* User Avatar with Profile dropdown style icon */}
            <div 
              onClick={() => setActiveView("settings")}
              className="h-8.5 w-8.5 rounded-full bg-slate-50 hover:bg-slate-100 border border-slate-200 flex items-center justify-center text-[10.5px] font-black font-mono text-slate-800 hover:text-blue-600 transition cursor-pointer select-none"
              title="GoMax Partner Settings"
            >
              SG
            </div>

            {hasApiKey ? (
              <div 
                onClick={() => setActiveView("ai_assistant")}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-50 hover:bg-blue-100/70 cursor-pointer border border-blue-200 rounded-full shrink-0 transition"
              >
                <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-pulse" />
                <span className="text-[8.5px] font-bold text-blue-700 uppercase font-mono">Core Assistant</span>
              </div>
            ) : (
              <div className="flex items-center gap-1.5 px-3 py-1.5 bg-orange-50 border border-orange-200 rounded-full shrink-0 select-none">
                <span className="text-[8.5px] font-black text-orange-600 uppercase font-mono">Sovereign CRM</span>
              </div>
            )}

          </div>

        </header>

        {/* View render hub space */}
        <main className="flex-1 p-6 space-y-6">
          
          {/* Back to Dashboard bar on inner pages */}
          {activeView !== "dashboard" && (
            <div className="bg-white border border-slate-200 p-3.5 rounded-xl flex items-center justify-between shadow-sm select-none">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-brand-accent animate-pulse"></span>
                <span className="text-xs text-slate-600 font-sans">Viewing Workspace Segment: <b className="text-slate-800 uppercase font-black tracking-wider">{activeView.replace("-", " ")}</b></span>
              </div>
              <button 
                onClick={() => setActiveView("dashboard")}
                className="px-4 py-1.5 bg-brand-accent hover:bg-brand-accent-hover text-white font-extrabold text-[10px] uppercase tracking-wider rounded-lg shadow-sm transition-all flex items-center gap-1.5 active:scale-95"
              >
                <ArrowLeft className="h-3.5 w-3.5 stroke-[2.5px]" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          )}

          {!isAuthorizedForView(userRole, activeView) ? (
            <div className="bg-white border border-rose-200 p-8 rounded-2xl shadow-sm text-center max-w-xl mx-auto my-12 space-y-4">
              <div className="h-16 w-16 bg-rose-50 border border-rose-100 rounded-full flex items-center justify-center mx-auto text-rose-600">
                <FolderLock className="h-8 w-8 text-rose-600 inline-block align-middle" />
              </div>
              <div>
                <span className="text-[10px] uppercase font-mono font-bold text-rose-750 bg-rose-50 border border-rose-150 px-2.5 py-0.5 rounded-lg">
                  GoMax OS Security Protocol
                </span>
                <h3 className="text-sm font-black text-slate-900 mt-2 uppercase">Access Restricted</h3>
                <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
                  Your active session profile (<b className="text-rose-700 font-bold">{userRole}</b>) is not permitted to audit the <b className="text-slate-900 font-bold">[{activeView.replace("-", " ")}]</b> workspace under regulatory constraints. Preselect a higher sandbox credential in GoMax settings to unlock this segment.
                </p>
              </div>
              <div className="pt-2">
                <button
                  onClick={() => setActiveView("dashboard")}
                  className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-[10.5px] uppercase tracking-wider rounded-xl transition shadow shadow-blue-105"
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <>

          {/* PREMIUM ROLE-WISE DASHBOARDS VIEW GUEST OR OPERATOR */}
          {activeView === "dashboard" && (
            <RoleDashboards 
              userRole={userRole}
              dealers={dealers}
              employees={employees}
              orders={orders}
              payments={payments}
              tasks={tasks}
              notifications={notifications}
              onNavigateView={setActiveView}
              onAddPaymentClick={() => setActiveView("collection")}
              products={products}
              onAddOrder={handleAddNewOrder}
              onRecordPayment={handleRecordPayment}
              onAddDailyTask={(newTask) => setTasks(prev => [newTask, ...prev])}
              onUpdateTaskStatus={handleUpdateTaskStatus}
            />
          )}

          {/* SIMPLIFIED STEP BY STEP ORDER ENTRY FORM */}
          {activeView === "order-entry" && (
            <OrderEntryForm 
              dealers={dealers} 
              products={products} 
              onAddOrder={handleAddNewOrder} 
              onNavigateView={setActiveView} 
              discountSlabs={discountSlabs}
              logisticsRates={logisticsRates}
            />
          )}

          {/* SUPER ADMIN CONFIGURE DLP RATE MASTER */}
          {activeView === "rate-master" && (
            <ProductRateMaster 
              products={products} 
              onUpdateProducts={setProducts} 
            />
          )}

          {/* Main collection vault dash */}
          {activeView === "collection" && (
            <div className="space-y-6">
              <CollectionVaultKpis dealers={dealers} />

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-8 space-y-5">
                  <AgingAnalyticsCards 
                    dealers={dealers} 
                    selectedBucket={selectedBucket} 
                    setSelectedBucket={setSelectedBucket} 
                  />

                  <div className="pt-2">
                    <DealersTable 
                      dealers={dealers}
                      selectedBucket={selectedBucket}
                      onUpdateNotes={handleUpdateNotes}
                      onRecordPayment={handleRecordPayment}
                      onSendReminder={handleTriggerWhatsAppTab}
                    />
                  </div>
                </div>

                <div className="lg:col-span-4">
                  <LivePaymentFeed 
                    payments={payments} 
                    dealers={dealers} 
                    onAddPayment={handleAddPayment} 
                  />
                </div>
              </div>
            </div>
          )}

          {/* AI BROADCAST HUB */}
          {activeView === "broadcast" && (
            <WhatsAppBroadcastSystem dealers={dealers} preselectedDealer={preselectedDealer} />
          )}

          {/* GO MAX CORE AI BOT */}
          {activeView === "insights" && (
            <AIInsightsAgent 
              dealers={dealers} 
              collectionSummary={collectionSummary} 
              userRole={userRole} 
              activeDealerName={userRole === "Dealer" ? activeLoggedInDealer.name : ""}
            />
          )}

          {/* SCHEME CALCULATOR */}
          {activeView === "calculator" && (
            <SchemeCalculator 
              dealers={dealers} 
              products={products}
              orders={orders}
              onApplyRebatePayment={handleApplyRebatePayment} 
              discountSlabs={discountSlabs}
              logisticsRates={logisticsRates}
            />
          )}

          {/* REGISTER DEALER */}
          {activeView === "onboard-dealer" && (
            <DealerOnboarding employees={employees} onAddDealer={handleAddNewDealer} />
          )}

          {/* REGISTER EMPLOYEE */}
          {activeView === "onboard-employee" && (
            <EmployeeOnboarding onAddEmployee={handleAddNewEmployee} />
          )}

          {/* ORDER JOURNAL LOG */}
          {activeView === "orders" && (
            <OrdersHistory 
              orders={orders} 
              products={products} 
              dealers={dealers} 
              onAddOrder={handleAddNewOrder} 
            />
          )}

          {/* STATEMENT LEDGERS WORKSPACE */}
          {activeView === "ledger" && (
            <DealerLedgerView 
              dealers={dealers} 
              orders={orders} 
              ledgers={ledgers} 
              payments={payments} 
              returns={returns} 
            />
          )}

          {/* WEEKLY PLAN */}
          {activeView === "weekly" && (
            <WeeklyPlanView 
              dealers={dealers} 
              employees={employees} 
              activeEmployeeId="EMP01" 
              onAddWeeklyPlan={handleAddWeeklyPlan} 
            />
          )}

          {/* DAILY TASK CHECKLISTS */}
          {activeView === "tasks" && (
            <DailyTasksView 
              tasks={tasks} 
              employees={employees} 
              activeEmployeeId="EMP01" 
              onUpdateTaskStatus={handleUpdateTaskStatus} 
            />
          )}

          {/* GPS ROAD TRACK TEAM */}
          {activeView === "gps" && (
            <GpsTrackerView employees={employees} dealers={dealers} />
          )}

          {/* GOODS RETURNS LOGS */}
          {activeView === "returns" && (
            <ProductReturnLog 
              returns={returns} 
              dealers={dealers} 
              products={products} 
              onAddReturn={handleAddNewReturn} 
              onApproveReturn={handleApproveReturnClaim} 
            />
          )}

          {/* NOTIFICATIONS LOG */}
          {activeView === "notify" && (
            <NotificationsCenter 
              notifications={notifications} 
              onMarkAsRead={handleMarkNotifAsRead} 
              onClearAll={handleClearNotifications} 
            />
          )}

          {/* EXCLUSIVE DEALER PORTAL WORKSPACE SUITE */}
          {activeView === "dealer-portal" && (
            <DealerPortalSuite 
              dealer={activeLoggedInDealer} 
              orders={orders.filter(o => o.dealerId === activeLoggedInDealer.id)} 
              payments={payments.filter(p => p.dealerName === activeLoggedInDealer.name)} 
              ledger={ledgers[activeLoggedInDealer.id] || []} 
              onSubmitDraftOrder={(qty, prodId) => {
                const p = products.find(pr => pr.id === prodId) || products[0];
                handleAddNewOrder({
                  dealerId: activeLoggedInDealer.id,
                  dealerName: activeLoggedInDealer.name,
                  product: p.name,
                  sku: p.SKU,
                  quantity: qty,
                  dlp: p.DLP,
                  discount: p.baseDiscount,
                  schemeBenefit: 10,
                  paymentStatus: "Pending",
                  location: activeLoggedInDealer.location
                });
              }}
              onApplyRebatePayment={handleApplyRebatePayment} 
              collectionSummary={collectionSummary}
            />
          )}

          {/* DYNAMIC PRODUCT CATALOG */}
          {activeView === "products" && (
            <ProductCatalog 
              products={products} 
              activeDealerId={activeDealerId} 
              dealers={dealers} 
              onNavigateView={setActiveView} 
            />
          )}

          {/* DYNAMIC SCHEMES & SLABS ACTIVE WORKSPACE */}
          {activeView === "schemes" && (
            <SchemesDashboard 
              dealers={dealers} 
              orders={orders} 
              products={products} 
              activeDealerId={activeDealerId} 
              onNavigateView={setActiveView} 
            />
          )}

          {/* CRM LOYALTY VOUCHERS AND REWARDS ACCRUAL */}
          {activeView === "rewards" && (
            <RewardsDashboard 
              dealer={activeLoggedInDealer} 
              orders={orders} 
              onNavigateView={setActiveView} 
            />
          )}

          {/* ANALYTICS REPORTS DESK */}
          {activeView === "reports" && (
            <ReportsCenter 
              orders={orders} 
              dealers={dealers} 
              employees={employees} 
            />
          )}

          {/* COMPLAINTS & WAREHOUSE MATERIAL LOSS WORKSPACE */}
          {activeView === "support" && (
            <SupportCenter 
              dealer={activeLoggedInDealer} 
              dealers={dealers} 
              activeDealerId={activeDealerId} 
            />
          )}

          {/* PRESET ACTIVE MODEL AI HELPER MACROS */}
          {activeView === "ai_assistant" && (
            <AiAssistantPage 
              dealers={dealers} 
              orders={orders} 
              tasks={tasks} 
              userRole={userRole} 
              activeDealerId={activeDealerId}
            />
          )}

          {/* DEALER STOCK INVENTORY DASHBOARD */}
          {activeView === "inventory" && (
            <InventoryDashboard 
              products={products} 
              activeDealerId={activeDealerId} 
            />
          )}

          {/* CONSIGNMENT LIVE DELIVERY TRACKING */}
          {activeView === "delivery" && (
            <DeliveryTracking />
          )}

          {/* PAYMENTS FREIGHT DIRECT REMITTANCES */}
          {activeView === "payments" && (
            <div className="p-6 bg-white border border-slate-200 rounded-2xl space-y-4 shadow-sm">
              <div className="pb-3 border-b border-slate-100">
                <span className="text-[10px] uppercase font-mono font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-lg tracking-wider">
                  GoMax Direct Payments Terminal
                </span>
                <h2 className="text-sm font-black text-slate-900 mt-2 uppercase tracking-wide">Payments Registry & Invoices Clearing</h2>
                <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">Submit dynamic payment receipts, trigger electronic bank transfers, and verify cheque clearings.</p>
              </div>
              <LivePaymentFeed 
                payments={payments} 
                dealers={dealers} 
                onAddPayment={handleAddPayment} 
              />
            </div>
          )}

          {/* SYSTEM ACCOUNTING Preferential SETTINGS */}
          {activeView === "settings" && (
            <SettingsPage 
              userRole={userRole} 
              onSwitchRole={setUserRole} 
              discountSlabs={discountSlabs}
              setDiscountSlabs={setDiscountSlabs}
              logisticsRates={logisticsRates}
              setLogisticsRates={setLogisticsRates}
              onResetData={() => {
                setProducts(PRODUCTS);
                setDealers(INITIAL_DEALERS);
                setEmployees(INITIAL_EMPLOYEES);
                setOrders(INITIAL_ORDERS);
                setTasks(INITIAL_TASKS);
                setPayments(INITIAL_PAYMENTS);
                setReturns(INITIAL_RETURNS);
                setNotifications(INITIAL_NOTIFICATIONS);
                
                // Also restore baseline slabs & transport weights
                setDiscountSlabs([
                  { min: 0, max: 50000, discountPercent: 12 },
                  { min: 50001, max: 100000, discountPercent: 14 },
                  { min: 100001, max: 250000, discountPercent: 16 },
                  { min: 250001, max: 999999999, discountPercent: 18 }
                ]);
                setLogisticsRates({
                  "Punjab": 1.0,
                  "Uttarakhand": 1.5,
                  "Jammu": 2.5,
                  "Guwahati Centre": 0.5,
                  "Shillong Expressway": 0.8,
                  "Silchar Industrial Area": 1.2
                });
              }} 
            />
          )}

            </>
          )}

        </main>

        {/* BOTTOM RIGHT SPEED DIAL FLOATING ACTIONS CONTROLLER */}
        <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5">
          {/* Expanded speed dial actions */}
          <QuickActionsSpeedDial onNavigateView={setActiveView} />
        </div>

      </div>

    </div>
  );
}

function QuickActionsSpeedDial({ onNavigateView }: { onNavigateView: (view: string) => void }) {
  const [isOpen, setIsOpen] = useState(false);

  const actions = [
    { label: "Book Adhesive Order", view: "order-entry", color: "bg-blue-600" },
    { label: "Receive Collection", view: "collection", color: "bg-teal-600" },
    { label: "Inward Bill Upload (OCR)", view: "inventory", color: "bg-orange-600" },
    { label: "Raise Customer Dispute", view: "support", color: "bg-red-500" },
    { label: "Enroll Onboard Dealer", view: "onboard-dealer", color: "bg-indigo-600" },
    { label: "Start Field Visit Itinerary", view: "tasks", color: "bg-amber-500" }
  ];

  return (
    <div className="flex flex-col items-end gap-2.5 select-none font-sans">
      {isOpen && (
        <div className="flex flex-col items-end gap-2 animate-fade-in font-sans">
          {actions.map((act) => (
            <button
              key={act.label}
              onClick={() => {
                onNavigateView(act.view);
                setIsOpen(false);
              }}
              className="flex items-center gap-2 bg-white border border-slate-200 shadow-xl px-4 py-2 rounded-xl hover:bg-slate-50 text-[11px] font-black text-slate-700 uppercase tracking-wide transition active:scale-95"
            >
              <div className={`h-2.5 w-2.5 rounded-full ${act.color}`} />
              <span>{act.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* Main trigger circular button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="h-12 w-12 rounded-full bg-[#ea580c] hover:bg-[#d94e08] text-white flex items-center justify-center shadow-2xl hover:shadow-cyan-100 transition-all active:scale-95 duration-150 border-t border-white/20 hover:scale-105"
        title="Quick Enterprise Command Center"
      >
        <span className={`text-xl font-bold font-mono transition-transform duration-300 transform block ${isOpen ? "rotate-45" : ""}`}>
          ＋
        </span>
      </button>
    </div>
  );
}
