import { create } from "zustand";

type Announcement = {
  title: string;
  message: string;
  recipientType: "all" | "selected";
  recipientIds: string[]; // only used when recipientType === "selected"
  propertyId: string;
  expiresAt: Date;
};

type CurrentStep = "edit-template" | "select-tenants";

type CRMStore = {
  announcement: Announcement;
  setAnnouncement: (announcement: Announcement) => void;
  dialogOpen: boolean;
  setDialogOpen: (open: boolean) => void;
  currentStep: CurrentStep;
  setCurrentStep: (step: CurrentStep) => void;
  resetAnnouncement: () => void;
};

export const useCRMStore = create<CRMStore>((set) => ({
  announcement: {
    recipientIds: [],
    title: "",
    message: "",
    recipientType: "all",
    propertyId: "",
    expiresAt: new Date(),
  },
  setAnnouncement: (announcement) => set({ announcement }),
  resetAnnouncement: () => set({ announcement: {
    title: "",
    message: "",
    recipientIds: [],
    recipientType: "all",
    propertyId: "",
    expiresAt: new Date(),
  } }),
  dialogOpen: false,
  setDialogOpen: (open) => set({ dialogOpen: open }),
  currentStep: "edit-template",
  setCurrentStep: (step) => set({ currentStep: step }),
}));
