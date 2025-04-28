import { create } from "zustand";

export interface TenantStore {
  name: string;
  email: string;
  userId: string;
  bedId: string;
  paidAmount: number;
  paymentMethod: "Online" | "Cash" | "UPI";
  discountAmount: number;
  joinDate: Date;
  securityAmount: number;
}
type AddTenantStore = {
  tenant: TenantStore;
  setTenant: (tenant: TenantStore) => void;
};

export const useAddTenantStore = create<AddTenantStore>((set) => ({
  tenant: {} as TenantStore,
  setTenant: (tenant: TenantStore) => set({ tenant }),
}));
