// types/user.ts
 type SubscriptionPlan = "basic" | "premium" | "enterprise";
 type UserRole = "admin" | "user";
 type UserStatus = "active" | "pending" | "suspended" | "rejected";
 type SubscriptionStatus = "active" | "inactive" | "expired";
 type PaymentStatus = "paid" | "unpaid";

 type Subscription = {
  plan: SubscriptionPlan;
  startDate: string; // Dates from APIs often come as strings
  endDate: string;
  status: SubscriptionStatus;
  paymentStatus: PaymentStatus;
}

 type TUser = {
  _id: string;
  profileImgUrl?: string;
  googleId?: string;
  phoneNumber?: string;
  name?: string;
  city?: string;
  state?: string;
  country?: string;
  email: string;
  role: UserRole;
  password?: string; // usually omitted on frontend
  status: UserStatus;
  subscription?: Subscription;
  propertyId?: string | null;
}
