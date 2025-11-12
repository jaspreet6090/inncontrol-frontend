import { create } from "zustand";

type TLeadStore = {
  lead: TLead;
  setLead: (lead: TLead) => void;
  resetLead: () => void;
};

export const useLeadStore = create<TLeadStore>((set) => ({
  lead: {
    name: "",
    email: "",
    phoneNumber: "",
    propertyId: "",
  },
  setLead: (lead) => set({ lead }),
  resetLead: () => set({ lead: {} as TLead }),
}));
