type TenantInfo = {
  _id?: string;
  phoneNumber?: string;
  name?: string;
  profileImgUrl?: string;
};

type BedInfo = {
  _id?: string;
  bedNumber?: string;
  rentStatus?: "occupied" | "vacant" | string;
};

type RoomInfo = {
  _id?: string;
  roomNumber?: string;
  rentType?: "shared" | "private" | string;
  sharedRentPerBed?: number;
  privateRoomRent?: number;
  availableBeds?: number;
  amenities?: string[];
  isActive?: boolean;
};

type FloorInfo = {
  _id?: string;
  floorName?: string;
};

type PropertyInfo = {
  _id?: string;
  name?: string;
};

type RentStatus = "Pending" | "Paid" | "Overdue" | string;

type TPublicBedInfo = {
  tenant?: TenantInfo;
  bed?: BedInfo;
  room?: RoomInfo;
  floor?: FloorInfo;
  property?: PropertyInfo;
  rentStatus?: RentStatus;
  joinDate?: string; // ISO string
  totalAmount?: number;
  paidAmount?: number;
  pendingAmount?: number;
  totalDues?: number;
};
