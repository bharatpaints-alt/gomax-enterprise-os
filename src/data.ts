import { 
  Dealer, 
  PaymentFeedItem, 
  Product, 
  Employee, 
  Order, 
  LedgerEntry, 
  DailyTask, 
  ReturnRequest, 
  Notification 
} from "./types";

export const PRODUCTS: Product[] = [
  { id: "P01", name: "GoMax Gold Tile Adhesive (C1TE)", category: "Tile Adhesive", SKU: "20 Kg Bag", DLP: 480, baseDiscount: 5, weightKg: 20 },
  { id: "P02", name: "GoMax Silver Star (Type-1) TS-01", category: "Tile Adhesive", SKU: "20 Kg Bag", DLP: 360, baseDiscount: 4, weightKg: 20 },
  { id: "P03", name: "GoMax Diamond Platinum (Type-3) TS-02", category: "Tile Adhesive", SKU: "20 Kg Bag", DLP: 720, baseDiscount: 6, weightKg: 20 },
  { id: "P04", name: "GoMax Super White Wall Putty", category: "Wall Putty", SKU: "40 Kg Bag", DLP: 980, baseDiscount: 8, weightKg: 40 },
  { id: "P05", name: "GoMax Star Grout - Water Resistant", category: "Grout", SKU: "5 Kg Pouch", DLP: 290, baseDiscount: 5, weightKg: 5 },
  { id: "P06", name: "GoMax Acrylic Undercoat Primer", category: "Paints", SKU: "20 Litre Pail", DLP: 3100, baseDiscount: 10, weightKg: 20 },
  { id: "P07", name: "GoMax WeatherMax Shield Exterior paint", category: "Paints", SKU: "20 Litre Pail", DLP: 5800, baseDiscount: 12, weightKg: 20 },
];

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "EMP01",
    name: "Aryan Sharma",
    mobile: "+91 91234 56789",
    email: "aryan.sharma@gomax.com",
    designation: "TSM",
    reportingManager: "Vikram Malhotra",
    territory: "Guwahati Circle",
    joiningDate: "2024-03-15",
    monthlyTarget: 1500000,
    annualTarget: 18000000,
    assignedDealerIds: ["D01", "D04", "D05"],
    mtdSales: 1120000,
    ytdSales: 3400000,
    attendanceStatus: "Checked In",
    attendanceTime: "09:12 AM"
  },
  {
    id: "EMP02",
    name: "Vikram Malhotra",
    mobile: "+91 92345 67890",
    email: "vikram.m@gomax.com",
    designation: "Sales Manager",
    reportingManager: "Sanjay Singhania (National Sales Head)",
    territory: "North East Region",
    joiningDate: "2022-05-10",
    monthlyTarget: 5000000,
    annualTarget: 60000000,
    assignedDealerIds: ["D01", "D02", "D03", "D04", "D05"],
    mtdSales: 4100000,
    ytdSales: 16500000,
    attendanceStatus: "Checked In",
    attendanceTime: "08:50 AM"
  },
  {
    id: "EMP03",
    name: "Sandhya Sen",
    mobile: "+91 93456 78901",
    email: "sandhya.sen@gomax.com",
    designation: "ESM",
    reportingManager: "Aryan Sharma",
    territory: "Shillong Expressway",
    joiningDate: "2024-11-01",
    monthlyTarget: 1000000,
    annualTarget: 12000000,
    assignedDealerIds: ["D02"],
    mtdSales: 680000,
    ytdSales: 2100000,
    attendanceStatus: "Checked In",
    attendanceTime: "09:30 AM"
  },
  {
    id: "EMP04",
    name: "Rahul Verma",
    mobile: "+91 94567 89012",
    email: "rahul.v@gomax.com",
    designation: "Field Employee",
    reportingManager: "Aryan Sharma",
    territory: "Silchar & Hailakandi",
    joiningDate: "2025-01-10",
    monthlyTarget: 800000,
    annualTarget: 9600000,
    assignedDealerIds: ["D03"],
    mtdSales: 820000,
    ytdSales: 2400000,
    attendanceStatus: "Checked Out",
    attendanceTime: "05:45 PM"
  }
];

export const INITIAL_DEALERS: Dealer[] = [
  {
    id: "D01",
    name: "Gupta Paints & Co.",
    owner: "Suresh Gupta",
    phone: "+91 98765 43210",
    location: "Guwahati Centre",
    outstanding: 4500000,
    dso: 58,
    riskScore: 72,
    creditLimit: 6000000,
    aging: {
      current: 1500000,
      delayed: 1800000,
      atRisk: 800000,
      critical: 400000,
      overdue90: 0
    },
    lastPayment: {
      amount: 450000,
      date: "2026-05-18",
      type: "RTGS"
    },
    paymentStatus: "Delayed",
    disputedAmount: 120000,
    notes: "Dealing with temporary local logistics bottlenecks. Promised RTGS balance settlement next Monday.",
    isInsured: true,
    assignedEmployeeId: "EMP01",
    assignedTsmId: "EMP01",
    gstIn: "18AAAAG1204F1Z3",
    productInterest: "Gold Tile Adhesive & Primer Paint",
    onboardingStatus: "Approved",
    openingBalance: 2000000
  },
  {
    id: "D02",
    name: "Royal Building Hardware",
    owner: "Ravi Kishan",
    phone: "+91 87654 32109",
    location: "Shillong Expressway",
    outstanding: 6800000,
    dso: 65,
    riskScore: 88,
    creditLimit: 8000000,
    aging: {
      current: 1200000,
      delayed: 1200000,
      atRisk: 1900000,
      critical: 1500000,
      overdue90: 1000000
    },
    lastPayment: {
      amount: 120000,
      date: "2026-05-10",
      type: "Cheque"
    },
    paymentStatus: "Critical",
    disputedAmount: 450000,
    notes: "Account shows persistent overdue payments. High credit saturation. Warning letter triggered under code CR-40.",
    isInsured: true,
    assignedEmployeeId: "EMP03",
    assignedTsmId: "EMP01",
    gstIn: "17BBBBR1905E1Z4",
    productInterest: "Diamond Platinum & Wall Putty",
    onboardingStatus: "Approved",
    openingBalance: 3000000
  },
  {
    id: "D03",
    name: "Kamakhya Traders",
    owner: "Kamlesh Das",
    phone: "+91 76543 21098",
    location: "Silchar Industrial Area",
    outstanding: 2200000,
    dso: 35,
    riskScore: 35,
    creditLimit: 5000000,
    aging: {
      current: 1800000,
      delayed: 400000,
      atRisk: 0,
      critical: 0,
      overdue90: 0
    },
    lastPayment: {
      amount: 800000,
      date: "2026-05-24",
      type: "UPI"
    },
    paymentStatus: "On Track",
    disputedAmount: 0,
    notes: "Historically highly compliant customer. Dynamic scheme discount computed for June advance stock orders.",
    isInsured: false,
    assignedEmployeeId: "EMP04",
    assignedTsmId: "EMP01",
    gstIn: "18CCCD1105D2Z9",
    productInterest: "Silver Star & Grout Sealant",
    onboardingStatus: "Approved",
    openingBalance: 1000000
  },
  {
    id: "D04",
    name: "Brahmaputra Decorators",
    owner: "Ankit Saikia",
    phone: "+91 65432 10987",
    location: "Jorhat Ring Road",
    outstanding: 1800000,
    dso: 48,
    riskScore: 54,
    creditLimit: 3000000,
    aging: {
      current: 800000,
      delayed: 600000,
      atRisk: 400000,
      critical: 0,
      overdue90: 0
    },
    lastPayment: {
      amount: 300000,
      date: "2026-05-15",
      type: "RTGS"
    },
    paymentStatus: "Delayed",
    disputedAmount: 50000,
    notes: "Small pricing dispute on GST ledger rebate invoice. Agreed to offset during next draft settlement process.",
    isInsured: true,
    assignedEmployeeId: "EMP01",
    assignedTsmId: "EMP01",
    gstIn: "18EEEEA1201K1Z5",
    productInterest: "Wall Putty Premium & Paint Shield",
    onboardingStatus: "Approved",
    openingBalance: 1200000
  },
  {
    id: "D05",
    name: "Dibrugarh Hardware Syndicate",
    owner: "Pranab Gogoi",
    phone: "+91 95432 00122",
    location: "Dibrugarh Bypass Circle",
    outstanding: 1200000,
    dso: 24,
    riskScore: 20,
    creditLimit: 4000000,
    aging: {
      current: 1200000,
      delayed: 0,
      atRisk: 0,
      critical: 0,
      overdue90: 0
    },
    lastPayment: {
      amount: 1500000,
      date: "2026-05-26",
      type: "NEFT"
    },
    paymentStatus: "On Track",
    disputedAmount: 0,
    notes: "Strong liquidity rating. Prefers digital receipts and requests automated bank reconciliation status reports.",
    isInsured: true,
    assignedEmployeeId: "EMP01",
    assignedTsmId: "EMP01",
    gstIn: "18FFFFK4231E1Z1",
    productInterest: "All Slabs & High Performance Adhesives",
    onboardingStatus: "Approved",
    openingBalance: 800000
  }
];

export const INITIAL_PAYMENTS: PaymentFeedItem[] = [
  {
    id: "TX-901",
    dealerName: "Gupta Paints & Co.",
    amount: 450000,
    mode: "RTGS",
    timestamp: "2026-05-27T04:12:00Z",
    referenceNumber: "RTGS99824612390",
    status: "Cleared"
  },
  {
    id: "TX-902",
    dealerName: "Kamakhya Traders",
    amount: 800000,
    mode: "UPI",
    timestamp: "2026-05-26T18:45:00Z",
    referenceNumber: "UPI88723910238",
    status: "Cleared"
  },
  {
    id: "TX-903",
    dealerName: "Royal Building Hardware",
    amount: 120000,
    mode: "Cheque",
    timestamp: "2026-05-25T11:30:00Z",
    referenceNumber: "CHQ550218",
    status: "Pending"
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: "ORD-001",
    invoiceNo: "GMX-26-4401",
    date: "2026-05-12",
    dealerId: "D01",
    dealerName: "Gupta Paints & Co.",
    product: "GoMax Gold Tile Adhesive (C1TE)",
    sku: "20 Kg Bag",
    quantity: 500,
    dlp: 480,
    discount: 5,
    schemeBenefit: 15,
    netRate: 441,
    gst: 39690,
    totalAmount: 260190,
    paymentStatus: "Paid",
    employeeId: "EMP01",
    location: "Guwahati Centre"
  },
  {
    id: "ORD-002",
    invoiceNo: "GMX-26-4402",
    date: "2026-05-15",
    dealerId: "D02",
    dealerName: "Royal Building Hardware",
    product: "GoMax Diamond Platinum (Type-3) TS-02",
    sku: "20 Kg Bag",
    quantity: 300,
    dlp: 720,
    discount: 6,
    schemeBenefit: 25,
    netRate: 651.8,
    gst: 35200,
    totalAmount: 230740,
    paymentStatus: "Pending",
    employeeId: "EMP03",
    location: "Shillong Expressway"
  },
  {
    id: "ORD-003",
    invoiceNo: "GMX-26-4403",
    date: "2026-05-21",
    dealerId: "D03",
    dealerName: "Kamakhya Traders",
    product: "GoMax Silver Star (Type-1) TS-01",
    sku: "20 Kg Bag",
    quantity: 1000,
    dlp: 360,
    discount: 4,
    schemeBenefit: 10,
    netRate: 335.6,
    gst: 60408,
    totalAmount: 396008,
    paymentStatus: "Paid",
    employeeId: "EMP04",
    location: "Silchar Industrial Area"
  },
  {
    id: "ORD-004",
    invoiceNo: "GMX-26-4404",
    date: "2026-05-24",
    dealerId: "D04",
    dealerName: "Brahmaputra Decorators",
    product: "GoMax Super White Wall Putty",
    sku: "40 Kg Bag",
    quantity: 400,
    dlp: 980,
    discount: 8,
    schemeBenefit: 30, // ₹30 off per bag 
    netRate: 871.6,
    gst: 62755,
    totalAmount: 411395,
    paymentStatus: "Pending",
    employeeId: "EMP01",
    location: "Jorhat Ring Road"
  }
];

export const INITIAL_LEDGERS: Record<string, LedgerEntry[]> = {
  "D01": [
    { id: "L01-1", date: "2026-04-01", description: "Opening Balance", type: "Opening", referenceNo: "OPEN-2026", debit: 2000000, credit: 0, balance: 2000000 },
    { id: "L01-2", date: "2026-05-12", description: "Invoice GMX-26-4401 - Material Dispensed", type: "Invoice", referenceNo: "GMX-26-4401", debit: 260190, credit: 0, balance: 2260190 },
    { id: "L01-3", date: "2026-05-18", description: "RTGS Remittance Received", type: "Payment", referenceNo: "RTGS99824612390", debit: 0, credit: 450000, balance: 1810190 },
    { id: "L01-4", date: "2026-05-26", description: "Commercial Slabs Incentive Credit Note", type: "Credit Note", referenceNo: "CN-61042", debit: 0, credit: 50000, balance: 1760190 }
  ],
  "D02": [
    { id: "L02-1", date: "2026-04-01", description: "Opening Balance", type: "Opening", referenceNo: "OPEN-2026", debit: 3000000, credit: 0, balance: 3000000 },
    { id: "L02-2", date: "2026-05-15", description: "Invoice GMX-26-4402 - Material Dispensed", type: "Invoice", referenceNo: "GMX-26-4402", debit: 230740, credit: 0, balance: 3230740 },
    { id: "L02-3", date: "2026-05-10", description: "Remittance Received via Cheque", type: "Payment", referenceNo: "CHQ550218", debit: 0, credit: 120000, balance: 3110740 }
  ],
  "D03": [
    { id: "L03-1", date: "2026-04-01", description: "Opening Balance", type: "Opening", referenceNo: "OPEN-2026", debit: 1000000, credit: 0, balance: 1000000 },
    { id: "L03-2", date: "2026-05-21", description: "Invoice GMX-26-4403 - Material Dispensed", type: "Invoice", referenceNo: "GMX-26-4403", debit: 396008, credit: 0, balance: 1396008 },
    { id: "L03-3", date: "2026-05-24", description: "UPI Remittance Recd", type: "Payment", referenceNo: "UPI88723910238", debit: 0, credit: 800000, balance: 596008 }
  ],
  "D04": [
    { id: "L04-1", date: "2026-04-01", description: "Opening Balance", type: "Opening", referenceNo: "OPEN-2026", debit: 1200000, credit: 0, balance: 1200000 },
    { id: "L04-2", date: "2026-05-24", description: "Invoice GMX-26-4404 - Material Dispensed", type: "Invoice", referenceNo: "GMX-26-4404", debit: 411395, credit: 0, balance: 1611395 }
  ],
  "D05": [
    { id: "L05-1", date: "2026-04-01", description: "Opening Balance", type: "Opening", referenceNo: "OPEN-2026", debit: 800000, credit: 0, balance: 800000 },
    { id: "L05-2", date: "2026-05-26", description: "NEFT Balance Clearance Remittance", type: "Payment", referenceNo: "NFT381905321", debit: 0, credit: 1500000, balance: -700000 }
  ]
};

export const INITIAL_TASKS: DailyTask[] = [
  {
    id: "TSK-01",
    employeeId: "EMP01",
    dealerId: "D01",
    dealerName: "Gupta Paints & Co.",
    taskType: "Outstanding Check",
    expectedCollection: 450000,
    expectedOrder: 200000,
    visitTime: "11:00 AM",
    priority: "High",
    status: "Completed",
    remarks: "Received commitment letter for payment of remaining overdue by Friday.",
    date: "2026-05-27"
  },
  {
    id: "TSK-02",
    employeeId: "EMP03",
    dealerId: "D02",
    dealerName: "Royal Building Hardware",
    taskType: "Visit",
    expectedCollection: 1000000,
    expectedOrder: 500000,
    visitTime: "01:30 PM",
    priority: "High",
    status: "In Progress",
    remarks: "At site. Looking to reconcile long overdue bills under 90+ days category.",
    date: "2026-05-27"
  },
  {
    id: "TSK-03",
    employeeId: "EMP04",
    dealerId: "D03",
    dealerName: "Kamakhya Traders",
    taskType: "Order Collection",
    expectedCollection: 0,
    expectedOrder: 1200000,
    visitTime: "03:00 PM",
    priority: "Medium",
    status: "Completed",
    remarks: "Secured a major bulk dispatch contract for TS-02 series tiles and primers.",
    date: "2026-05-27"
  },
  {
    id: "TSK-04",
    employeeId: "EMP01",
    dealerId: "D04",
    dealerName: "Brahmaputra Decorators",
    taskType: "Reconciliation",
    expectedCollection: 300000,
    expectedOrder: 0,
    visitTime: "04:30 PM",
    priority: "Medium",
    status: "Pending",
    remarks: "",
    date: "2026-05-27"
  }
];

export const INITIAL_RETURNS: ReturnRequest[] = [
  {
    id: "RTN-001",
    dealerId: "D01",
    dealerName: "Gupta Paints & Co.",
    invoiceNo: "GMX-26-3101",
    product: "GoMax Acrylic Undercoat Primer",
    quantity: 5,
    reason: "Damaged during warehouse transit. Lid seal broken.",
    returnDate: "2026-05-20",
    approvalStatus: "Approved",
    creditNoteStatus: "Issued"
  },
  {
    id: "RTN-002",
    dealerId: "D02",
    dealerName: "Royal Building Hardware",
    invoiceNo: "GMX-26-3904",
    product: "GoMax Silver Star (Type-1) TS-01",
    quantity: 40,
    reason: "Moisture infiltration. Hardened bags found in batch.",
    returnDate: "2026-05-24",
    approvalStatus: "Pending",
    creditNoteStatus: "Pending"
  }
];

export const INITIAL_NOTIFICATIONS: Notification[] = [
  {
    id: "N-01",
    title: "Overdue Credit Alert: Royal Building Hardware",
    message: "₹10L exceeds 90+ days milestone. Delivery hold proposed automatically by risk engine.",
    category: "Payment",
    timestamp: "2026-05-27T06:15:00Z",
    read: false,
    alertLevel: "high"
  },
  {
    id: "N-02",
    title: "Cumulative Sales Slab Achievement: Kamakhya Traders",
    message: "Achieved the 6-monthly slab multiplier (1200+ bags sold). Net rate per bag decreased by ₹15.",
    category: "Scheme",
    timestamp: "2026-05-26T18:45:00Z",
    read: false,
    alertLevel: "medium"
  },
  {
    id: "N-03",
    title: "Onboarding Proposal Submitted",
    message: "New sub-dealer 'Barua Tiles & Marbles' submitted GST documents. Waiting for field audit details.",
    category: "Onboarding",
    timestamp: "2026-05-26T12:00:00Z",
    read: true,
    alertLevel: "low"
  },
  {
    id: "N-04",
    title: "Product Return Notification: Royal Building Hardware",
    message: "Submitted dynamic return claim for 40 bags of hardened Type-1 adhesive bags.",
    category: "Return",
    timestamp: "2026-05-24T16:20:00Z",
    read: false,
    alertLevel: "medium"
  }
];
