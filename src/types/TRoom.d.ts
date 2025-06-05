type TRoom = {
  _id?: string;
  propertyId: string;
  floorId: string;
  roomNumber: string;
  totalBeds: number;
  rentType?: TSeaterType;
  depositAmount?: number;
  sharedRentPerBed?: number;
  privateRoomRent?: number;
  availableBeds?: number;
  isActive?: boolean;
  amenities: string[]; 
  images?: {
    url: string;
    label?: string;
  }[];
};
