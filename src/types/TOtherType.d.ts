type VerificationType = {
  status: string;
  reviewedAt: string;
  notes: string;
};

type TGender = "Male" | "Female" | "Other";
type TTenantType = "Student" | "Working" | "Other";
type NewUserType = TUser & {
  verifications: {
    rentingTerms: VerificationType;
    idVerification: VerificationType;
    backgroundCheck: VerificationType;
    policeVerification: VerificationType;
  };
};

type TGuestUser = {
  user: NewUserType;
  rentalDetails: {
    fullName: string;
    totalDues: number;
    fixedMonthlyRent: number;
    addRentOn: string;
    securityDeposit: number;
    roomNumber?: string;
    dateOfJoining: string;
    moveOutDate?: string;
    noticePeriodDays: string;
    agreementPeriodMonths: string;
    assignedTenantId?: string;
  };
};
