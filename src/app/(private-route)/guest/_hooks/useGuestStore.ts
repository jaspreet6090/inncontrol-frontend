import { create } from "zustand";

type GuestFormState = {
  pendingAmount: number;
  paidAmount: number;
  paymentMethod: PaymentMethod;
};

type GuestState = {
  guestData: GuestFormState;
  setGuestData: (guestData: GuestFormState) => void;
  resetGuestData: () => void;
};

export const useGuestStore = create<GuestState>()((set) => ({
  guestData: {
    pendingAmount: 0,
    paidAmount: 0,
    paymentMethod: "Cash",
  },
  setGuestData: (guestData) => set({ guestData }),
  resetGuestData: () =>
    set({
      guestData: {
        pendingAmount: 0,
        paidAmount: 0,
        paymentMethod: "Cash",
      },
    }),
}));
