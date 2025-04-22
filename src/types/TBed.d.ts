type TBedRentStatus = "available" | "occupied";
type TSeaterType = "shared" | "private";

interface TBed {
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
    pendingFee: number;

  };
  
  seaterType?: TSeaterType;
}
