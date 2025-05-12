import { create } from "zustand";

type GuestProfileImage = {
  file: File | null;
  url: string;
};

type GuardianDetails = {
  fatherName?: string;
  fatherContact?: string;
  motherName?: string;
  localGuardianName?: string;
  localGuardianPhone?: string;
  localGuardianAddress?: string;
};

export type TGuestData = {
  name?: string;
  email?: string;
  phoneNumber?: string;
  gender?: "Male" | "Female" | "Other";
  dateOfBirth?: Date;
  tenantType?: TTenantType;
  bloodGroup: string;
  courseYear: string;
  officeOrCollegeName: string;
  instituteId: string;
  govtIdNumber: string;
  permanentAddress: string;
  currentAddress: string;
  nationality: string;
  motherTongue: string;
  profileImage: GuestProfileImage;
  guardianDetails?: GuardianDetails;
};

type GuestStore = {
  guestData: TGuestData;
  updateGuest: (updatedData: Partial<TGuestData>) => void;
  resetGuest: () => void;
};

const initialGuestState: TGuestData = {
  name: "",
  email: "",
  phoneNumber: "",
  gender: undefined,
  profileImage: {
    file: null,
    url: "",
  },
  bloodGroup: "",
  courseYear: "",
  officeOrCollegeName: "",
  instituteId: "",
  govtIdNumber: "",
  permanentAddress: "",
  currentAddress: "",
  nationality: "",
  motherTongue: "",
  guardianDetails: {
    fatherName: "",
    fatherContact: "",
    motherName: "",
    localGuardianName: "",
    localGuardianPhone: "",
    localGuardianAddress: "",
  },
};

export const useGuestStore = create<GuestStore>((set) => ({
  guestData: initialGuestState,
  updateGuest: (updatedData) =>
    set((state) => ({
      guestData: {
        ...state.guestData,
        ...updatedData,
        guardianDetails: {
          ...state.guestData.guardianDetails,
          ...updatedData.guardianDetails,
        },
        profileImage: {
          ...state.guestData.profileImage,
          ...updatedData.profileImage,
        },
      },
    })),
  resetGuest: () => set({ guestData: initialGuestState }),
}));
