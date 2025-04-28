type PaymentStatus = "Pending" | "Paid" | "partial";
type PaymentMethod = "UPI" | "Online" | "Cash";

type TGuestManagement = {
  _id: string;
  email: string;
  username: string;
  floorNumber: number;
  roomNumber: string;
  paymentMethod: PaymentMethod;
  totalAmount: number;
  pendingAmount: number;
  paymentStatus: PaymentStatus;
  paidAmount: number;
};
