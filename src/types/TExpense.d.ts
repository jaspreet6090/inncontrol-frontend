type TExpense = {
  _id: string;
  category: {
    _id: string;
    name: string;
    icon: string;
    description: string;
  };
  amount: number;
  date: string; // ISO date string
  paidBy: string; // userId
  paidTo: string; // name
  description: string;
  collectionMode: string; // e.g., "PhonePe", "Cash", etc.
  billImage: string; // Image URL
  createdAt: string;
  updatedAt: string;
};
