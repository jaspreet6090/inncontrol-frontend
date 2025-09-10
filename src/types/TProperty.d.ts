type TPropertyStatus = "active" | "pending" | "suspended" | "rejected";
type TPropertyType = "Hostel" | "Flat" | "Pg";

type TProperty = {
  _id?: string;
  name: string;
  email: string;
  description?: string;
  address?: string;
  pincode?: string;
  city?: string;
  location: string;
  totalFloors: number;
  status?: PropertyStatus;
  type: PropertyType;
  createdBy: string;
  createdAt?: string;
  maintenance?: {
    isOngoing: boolean;
    description?: string;
    startDate?: Date;
    endDate?: Date;
  };
};
