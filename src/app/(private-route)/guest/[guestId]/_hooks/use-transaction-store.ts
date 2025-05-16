import { create } from "zustand";

type TTransactionStore = {
  amount?: number;
  categoryId: string;
  categoryName: string;
  dueDate?: Date;

  tenantId: string;
};

type TransactionStore = {
  transaction: TTransactionStore;
  setTransaction: (data: TTransactionStore) => void;
  updateTransactionField: <K extends keyof TTransactionStore>(
    key: K,
    value: TTransactionStore[K]
  ) => void;
  resetTransaction: () => void;
};

const defaultTransaction: TTransactionStore = {
  categoryId: "",
  categoryName: "",
  dueDate: new Date(),
  tenantId: "",
};

export const useTransactionStore = create<TransactionStore>((set) => ({
  transaction: defaultTransaction,

  setTransaction: (data: TTransactionStore) =>
    set(() => ({ transaction: data })),

  updateTransactionField: (key, value) =>
    set((state) => ({
      transaction: {
        ...state.transaction,
        [key]: value,
      },
    })),

  resetTransaction: () => set({ transaction: defaultTransaction }),
}));
