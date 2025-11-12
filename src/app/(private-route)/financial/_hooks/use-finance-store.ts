import { create } from "zustand";

type TStore = {
  finance: TFinance;
  setFinance: (data: TFinance) => void;
  updateFinance: (data: Partial<TFinance>) => void;
  resetFinance: () => void;
};

const initialFinance: TFinance = {
  type: "income",
  date: new Date(),
  amountType: "fixed",
};

export const useFinanceStore = create<TStore>((set) => ({
  finance: initialFinance,

  setFinance: (data: TFinance) => set({ finance: data }),

  updateFinance: (data: Partial<TFinance>) =>
    set((state) => ({
      finance: {
        ...state.finance,
        ...data,
      },
    })),

  resetFinance: () => set({ finance: initialFinance }),
}));
