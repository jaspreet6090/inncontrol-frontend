import { create } from "zustand";

type SignupState = {
  name: string;
  email: string;
  password: string;
  confirmpassword: string;
};

type SigninState = {
  email: string;
  password: string;
};

type AuthState = {
  signup: SignupState;
  resetSignup: () => void;
  setSignup: (signup: SignupState) => void;

  signin: SigninState;
  resetSignin: () => void;
  setSignin: (signin: SigninState) => void;

  otp: string[];
  setOtpDigit: (index: number, value: string) => void;
  resetOtp: () => void;
};

export const useAuthStore = create<AuthState>()(
  (set) => ({
  signup: {
    name: "",
    email: "",
    password: "",
    confirmpassword: "",
  },
  setSignup: (signup) => set({ signup }),
  resetSignup: () =>
    set({
      signup: {
        name: "",
        email: "",
        password: "",
        confirmpassword: "",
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

  otp: Array(6).fill(""),
  setOtpDigit: (index, value) =>
    set((state) => {
      const updatedOtp = [...state.otp];
      updatedOtp[index] = value;
      return { otp: updatedOtp };
    }),
  resetOtp: () => set({ otp: Array(6).fill("") }),
}));
