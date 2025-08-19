type TTenant = {
  _id: string;
  userId:string
  propertyId: Types.ObjectId;
  floorId: Types.ObjectId;
  roomId: Types.ObjectId;
  bedId: Types.ObjectId;

  isActive: boolean;
  startDate: Date;
  endDate?: Date;

  totalAmount?: number;
  paidAmount: number;
  pendingAmount?: number;
  lastPaidOn?: Date;
  carryForward?: number;
  totalDue?: number;
  discountAmount: number;
  discountNote?: string;
  dueDate?: Date;
  joinData?: Date;
  nextDueDate?: Date;

  paymentStatus: "Pending" | "Paid" | "partial";
  paymentMethod: "UPI" | "Online" | "Cash";
};
