export type UserRole = 
  | "Super Admin" 
  | "Admin" 
  | "Sales Manager" 
  | "TSM" 
  | "ESM" 
  | "Field Employee" 
  | "Dealer";

export interface AgingBreakdown {
  current: number; // 0-30 days
  delayed: number; // 31-45 days
  atRisk: number;  // 46-60 days
  critical: number; // 61-90 days
  overdue90: number; // 90+ days
}

export interface PaymentInfo {
  amount: number;
  date: string;
  type: string;
}

export interface Dealer {
  id: string;
  name: string;
  owner: string;
  phone: string;
  location: string;
  outstanding: number;
  dso: number;
  riskScore: number; // 1-100 indicating credit risk
  creditLimit: number;
  aging: AgingBreakdown;
  lastPayment: PaymentInfo;
  paymentStatus: "On Track" | "Delayed" | "Critical";
  disputedAmount: number;
  notes: string;
  isInsured: boolean;
  assignedEmployeeId?: string;
  assignedTsmId?: string;
  gstIn?: string;
  productInterest?: string;
  onboardingStatus?: "Pending" | "Verification" | "Approved";
  openingBalance?: number;
  documents?: string[];
}

export interface PaymentFeedItem {
  id: string;
  dealerName: string;
  amount: number;
  mode: "RTGS" | "Cheque" | "UPI" | "NEFT";
  timestamp: string;
  referenceNumber: string;
  status: "Cleared" | "Pending" | "Bounced";
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface Product {
  id: string;
  name: string;
  category: "Tile Adhesive" | "Paints" | "Wall Putty" | "Grout";
  SKU: string;
  DLP: number; // Dealer List Price (base price per bag/canister)
  baseDiscount: number; // in %
  couponCost?: number;
  freightAdjustment?: number;
  locationAdjustment?: number;
  isActive?: boolean;
  gstPercent?: number;
  weightKg?: number;
}

export interface Employee {
  id: string;
  name: string;
  mobile: string;
  email: string;
  designation: string;
  reportingManager: string;
  territory: string;
  joiningDate: string;
  monthlyTarget: number;
  annualTarget: number;
  assignedDealerIds: string[];
  mtdSales: number;
  ytdSales: number;
  attendanceStatus?: "Checked In" | "Checked Out" | "Absent";
  attendanceTime?: string;
}

export interface Order {
  id: string;
  invoiceNo: string;
  date: string;
  dealerId: string;
  dealerName: string;
  product: string;
  sku: string;
  quantity: number;
  dlp: number;
  discount: number; // direct %
  schemeBenefit: number; // calculated discount per bag ₹
  netRate: number; // final net rate per bag/unit
  gst: number; // total tax ₹
  totalAmount: number; // inclusive GST
  paymentStatus: "Paid" | "Pending" | "Overdue";
  employeeId?: string;
  location: string;
}

export interface LedgerEntry {
  id: string;
  date: string;
  description: string;
  type: "Opening" | "Invoice" | "Payment" | "Credit Note" | "Debit Note";
  referenceNo: string;
  debit: number; // increase outstanding (+dr)
  credit: number; // decrease outstanding (-cr)
  balance: number; // cumulative running balance
}

export interface DailyTask {
  id: string;
  employeeId: string;
  dealerId: string;
  dealerName: string;
  taskType: "Visit" | "Order Collection" | "Outstanding Check" | "Scheme Retract" | "Reconciliation";
  expectedCollection: number;
  expectedOrder: number;
  visitTime: string;
  priority: "Low" | "Medium" | "High";
  status: "Pending" | "In Progress" | "Completed" | "Missed";
  remarks: string;
  date: string;
}

export interface WeeklyPlan {
  id: string;
  employeeId: string;
  weekRange: string;
  status: "Draft" | "Submitted" | "Approved";
  objectives: string[];
  plannedVisits: Array<{
    day: "Monday" | "Tuesday" | "Wednesday" | "Thursday" | "Friday" | "Saturday" | "Sunday";
    dealerId: string;
    purpose: string;
  }>;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  category: "Payment" | "Order" | "Task" | "Scheme" | "Return" | "Performance" | "Onboarding";
  timestamp: string;
  read: boolean;
  alertLevel: "low" | "medium" | "high";
}

export interface ReturnRequest {
  id: string;
  dealerId: string;
  dealerName: string;
  invoiceNo: string;
  product: string;
  quantity: number;
  reason: string;
  returnDate: string;
  approvalStatus: "Pending" | "Approved" | "Rejected";
  creditNoteStatus: "Pending" | "Issued" | "None";
}

export interface GPSVisit {
  id: string;
  employeeId: string;
  employeeName: string;
  dealerId: string;
  dealerName: string;
  checkInTime?: string;
  checkOutTime?: string;
  status: "Completed" | "Missed" | "Ongoing";
  distanceTravelled: number; // in km
  visitTime: string;
  remarks: string;
}
