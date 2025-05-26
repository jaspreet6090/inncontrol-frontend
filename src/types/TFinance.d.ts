type TFinance = {
  _id?: string; // Optional if not returned from DB yet
  propertyId?: string;
  type?: "income" | "expense";
  date: Date;
  categoryId?: string;
  category?: string;
  amountType?: "fixed" | "variable";
  amount?: number;
  description?: string;
  createdAt?: Date;
};
