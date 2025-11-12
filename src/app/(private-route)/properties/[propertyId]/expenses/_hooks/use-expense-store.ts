import { create } from "zustand";

export type TCollectionMode = "Cash" | "GPay" | "PhonePe" | "Paytm" | "UPI";

export const collectionMode = ["Cash", "GPay", "PhonePe", "Paytm", "UPI"] as const;
interface ExpenseStoreType {
  billImage: {
    preview: string;
    file: File | null;
  };
  categoryId: string; //categoryId
  amount?: number;
  date: Date;
  paidTo: string;
  description: string;
  collectionMode?: TCollectionMode;
  customCategoryName?: string;
}
interface ExpenseStore {
  expense: ExpenseStoreType;
  setExpense: (expense: ExpenseStoreType) => void;
  resetExpense: () => void;
}

export const useExpenseStore = create<ExpenseStore>((set) => ({
  expense: {
    billImage: {
      preview: "",
      file: null,
    },
    categoryId: "",
    date: new Date(),
    paidTo: "",
    description: "",
  },
  setExpense: (expense) => set({ expense }),
  resetExpense: () => set({ expense: {} as ExpenseStoreType }),
}));
