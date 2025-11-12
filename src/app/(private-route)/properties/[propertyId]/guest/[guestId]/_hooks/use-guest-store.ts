import { create } from "zustand";

type TImageType = {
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

export type TTenantType = "Student" | "Working" | "Other"; // Assuming it's defined like this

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
  profileImage: TImageType;
  guardianDetails?: GuardianDetails;
  agreementFile: TImageType;
  idFrontImageFile: TImageType;
  idBackImageFile: TImageType;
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
  dateOfBirth: undefined,
  tenantType: undefined,
  bloodGroup: "",
  courseYear: "",
  officeOrCollegeName: "",
  instituteId: "",
  govtIdNumber: "",
  permanentAddress: "",
  currentAddress: "",
  nationality: "",
  motherTongue: "",
  profileImage: {
    file: null,
    url: "",
  },
  idFrontImageFile: {
    file: null,
    url: "",
  },
  idBackImageFile: {
    file: null,
    url: "",
  },
  agreementFile: {
    file: null,
    url: "",
  },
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
        agreementFile: {
          ...state.guestData.agreementFile,
          ...updatedData.agreementFile,
        },
        idFrontImageFile: {
          ...state.guestData.idFrontImageFile,
          ...updatedData.idFrontImageFile,
        },
        idBackImageFile: {
          ...state.guestData.idBackImageFile,
          ...updatedData.idBackImageFile,
        },
      },
    })),

  resetGuest: () => set({ guestData: initialGuestState }),
}));
