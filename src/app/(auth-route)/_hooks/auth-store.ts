import { create } from "zustand";

type SignupState = {
  name: string;
  email: string;
  password: string;
  phoneNumber: string;
  confirmpassword: string;
  currency: string;
};

type SigninState = {
  email: string;
  password: string;
};

type ForgotPasswordState = {
  email: string;
  newPassword: string;
};

type AuthState = {
  signup: SignupState;
  resetSignup: () => void;
  setSignup: (signup: SignupState) => void;

  signin: SigninState;
  resetSignin: () => void;
  setSignin: (signin: SigninState) => void;

  forgotPassword: ForgotPasswordState;
  resetForgotPassword: () => void;
  setForgotPassword: (forgotPassword: ForgotPasswordState) => void;

  otp: string[];
  setOtpDigit: (index: number, value: string) => void;
  resetOtp: () => void;
};

export const useAuthStore = create<AuthState>()((set) => ({
  signup: {
    name: "",
    email: "",
    password: "",
    phoneNumber: "",
    confirmpassword: "",
    currency: "INR",
  },
  setSignup: (signup) => set({ signup }),
  resetSignup: () =>
    set({
      signup: {
        phoneNumber: "",
        name: "",
        email: "",
        password: "",
        confirmpassword: "",
        currency: "INR",
      },
    }),

  signin: {
    email: "",
    password: "",
  },
  setSignin: (signin) => set({ signin }),
  resetSignin: () =>
    set({
      signin: {
        email: "",
        password: "",
      },
    }),

  forgotPassword: {
    email: "",
    newPassword: "",
  },
  setForgotPassword: (forgotPassword) => set({ forgotPassword }),
  resetForgotPassword: () =>
    set({
      forgotPassword: {
        email: "",
        newPassword: "",
      },
    }),
  otp: Array(6).fill(""),
  setOtpDigit: (index, value) =>
    set((state) => {
      const updatedOtp = [...state.otp];
      updatedOtp[index] = value;
      return { otp: updatedOtp };
    }),
  resetOtp: () => set({ otp: Array(6).fill("") }),
}));
