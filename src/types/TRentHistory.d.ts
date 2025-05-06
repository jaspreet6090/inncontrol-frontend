type TRentHistory = {
  _id: string;
  useId: string;
  assignedTenantId: string;
  propertyId: {
    _id: string;
    name: string;
  };
  amount: number;
  type: string;
  method: string;
  date: Date;
  note: string;
  createdById: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
};
