type PaymentStatus = "Pending" | "Paid" | "partial";
type PaymentMethod = "UPI" | "Online" | "Cash";

type TGuestManagement = {
  _id: string;
  email: string;
  isActive?: boolean;
  startDate?: string;
  endDate?: string;

  // Optional: rent info from bed at time of assignment
  totalAmount?: number;
  paidAmount?: number;
  pendingAmount?: number;
  securityAmount?: number;
  lastPaidOn?: string;
  carryForward?: number;
  totalDue?: number;
  discountAmount?: number;
  discountNote?: string;
  dueDate?: string;
  joinData?: string;
  nextDueDate?: string;

  username: string;
  floorNumber: number;
  roomNumber: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  pendingAmount: number;
  paymentStatus: PaymentStatus;
  paidAmount: number;
  userId?: string;
  propertyId?: string;
  floorId?: string;
  roomId?: string;
  bedId?: string;
  rentCycle?: string;
  rentStartDay?: number;
  createdAt?: string;
  updatedAt?: string;
};
