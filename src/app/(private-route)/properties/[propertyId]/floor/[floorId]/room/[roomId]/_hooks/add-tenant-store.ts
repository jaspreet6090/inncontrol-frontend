import { create } from "zustand";

type AddTenantStore = {
    tenant: TTenant
    setTenant: (tenant: TTenant) => void;
};


export const useAddTenantStore = create<AddTenantStore>((set) => ({
  tenant: {} as TTenant,
  setTenant: (tenant: TTenant) => set({ tenant }),
}));