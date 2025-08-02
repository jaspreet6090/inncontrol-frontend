type TAdvanceUser = {
  _id: string;
  phoneNumber: string;
  email?: string;
  notes?: string;
  advancePaidAmount: number;
  createdAt: string; // or Date, if you parse it
  name: string;
  paymentDate: string; // or Date
  propertyId: string;
  updatedAt: string; // or Date
};
