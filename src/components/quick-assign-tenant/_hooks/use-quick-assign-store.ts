import { create } from "zustand";

type BedDetails = {
  floorId?: string;
  roomId?: string;
  bedId?: string;
  propertyId?: string;
};

type TenantDetails = {
  name: string;
  email?: string;
  bedId: string;
  paidAmount: number;
  paymentMethod?: "Online" | "Cash" | "UPI";
  discountAmount?: number;
  joinDate: Date;
  securityAmount?: number;
  phoneNumber: string;
};

type TQuickAssignStore = {
  bedDetails: BedDetails;
  setBedDetails: (bedDetails: BedDetails) => void;
  tenantDetails: TenantDetails;
  setTenantDetails: (tenantDetails: TenantDetails) => void;
  open: boolean;
  setOpen: (open: boolean) => void;
  currentStep: number;
  setCurrentStep: (step: number) => void;
};

const useQuickAssignStore = create<TQuickAssignStore>((set) => ({
  bedDetails: {},
  setBedDetails: (bedDetails) => set({ bedDetails }),
  tenantDetails: {} as TenantDetails,
  setTenantDetails: (tenantDetails) => set({ tenantDetails }),
  open: false,
  setOpen: (open) => set({ open }),
  currentStep: 1,
  setCurrentStep: (step) => set({ currentStep: step }),
}));

export default useQuickAssignStore;
