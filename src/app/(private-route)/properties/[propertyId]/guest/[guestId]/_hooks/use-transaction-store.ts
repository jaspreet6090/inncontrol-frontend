import { create } from "zustand";

type TDueStore = {
  amount?: number;
  categoryId: string;
  categoryName: string;
  dueDate?: Date;

  tenantId: string;
};

type TransactionStore = {
  transaction: TDueStore;
  seTDue: (data: TDueStore) => void;
  updateTransactionField: <K extends keyof TDueStore>(
    key: K,
    value: TDueStore[K]
  ) => void;
  reseTDue: () => void;
};

const defaulTDue: TDueStore = {
  categoryId: "",
  categoryName: "",
  dueDate: new Date(),
  tenantId: "",
};

export const useTransactionStore = create<TransactionStore>((set) => ({
  transaction: defaulTDue,

  seTDue: (data: TDueStore) => set(() => ({ transaction: data })),

  updateTransactionField: (key, value) =>
    set((state) => ({
      transaction: {
        ...state.transaction,
        [key]: value,
      },
    })),

  reseTDue: () => set({ transaction: defaulTDue }),
}));
