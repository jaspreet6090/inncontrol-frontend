type TBedRentStatus = "available" | "occupied";
type TSeaterType = "shared" | "private";

interface TBed {
  _id?: string; // optional if not yet saved to DB
  floorId: string; // ObjectId string
  roomId: string; // ObjectId string
  bedNumber: string;
  rentStatus: TBEdRentStatus;
  seaterType?: TSeaterType;
}
