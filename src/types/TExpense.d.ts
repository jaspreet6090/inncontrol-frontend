type TExpense = {
  _id: string;
  amount: number;
  date: string; // ISO 8601 date string
  paidBy: string;
  paidTo: string;
  description: string;
  collectionMode: string;
  billImage: string | null; // can be a string (URL or path) or null
  categoryId: string;
  categoryName: string;
};



type TExpenseCategory = {
  _id: string;
  name: string;
  icon: string;
  description?: string;
}