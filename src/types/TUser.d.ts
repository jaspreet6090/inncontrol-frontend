// types/user.ts
type SubscriptionPlan = "basic" | "premium" | "enterprise";
type UserRole = "admin" | "user" | "wardan";
type UserStatus = "active" | "pending" | "suspended" | "rejected";
type SubscriptionStatus = "active" | "inactive" | "expired";
type PaymentStatus = "paid" | "unpaid";

type Subscription = {
  plan: SubscriptionPlan;
  startDate: string;
  endDate: string;
  status: SubscriptionStatus;
  paymentStatus: PaymentStatus;
};

type TUser = {
  currency?: string;
  _id: string;
  googleId?: string;
  phoneNumber?: string;
  name: string;
  city?: string;
  state?: string;
  country?: string;
  email: string;
  role?: UserRole;
  dateOfBirth?: string;
  gender?: TGender;
  tenantType?: TTenantType;
  bloodGroup?: string;
  courseYear?: string;
  officeOrCollegeName?: string;
  instituteId?: string;
  govtIdNumber?: string;
  permanentAddress?: string;
  currentAddress?: string;
  nationality?: string;
  motherTongue?: string;
  isOccupied?: boolean;
  profileImgUrl: string;
  guardianDetails?: {
    fatherName?: string;
    fatherContact?: string;
    motherName?: string;
    localGuardianName?: string;
    localGuardianPhone?: string;
    localGuardianAddress?: string;
  };
  verificationDocuments?: {
    idFrontImageUrl?: string;
    idBackImageUrl?: string;
    agreementUrl?: string;
  };
  password?: string;
  status?: UserStatus;
  subscription?: Subscription;
  propertyId?: Types.ObjectId | null;
  documentsUploadedAt?: Date;
  createdAt?: string;
  updatedAt?: string;
  propertyIds?: string[];

  propertyPermissions: Record<string, WardanPermissionMap>;
};
