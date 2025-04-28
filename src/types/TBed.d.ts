type TBedRentStatus = "available" | "occupied";
type TSeaterType = "shared" | "private";

type TBed = {
  _id?: string; // optional if not yet saved to DB
  floorId: string; // ObjectId string
  roomId: string; // ObjectId string
  bedNumber: string;
  rentStatus: TBEdRentStatus;
  assignedTenant?: {
    _id: string;
    name: string;
    userId: string;
    profileImgUrl: string;
    totalAmount: number;
    securityAmount: number;
    paidAmount: number;
    pendingAmount: number;
  };

  seaterType?: TSeaterType;
}
