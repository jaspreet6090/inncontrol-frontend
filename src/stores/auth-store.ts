import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

type SignupState = {
  email: string;
  password: string;
  confirmpassword: string;
};

type SigninState = {
  email: string;
  password: string;
}
type AuthState = {
  token: string | null;
  user: TUser | null;
  setAuth: (user: TUser, token: string) => void;
  logout: () => void;
  signup: SignupState;
  setSignup: (signup: SignupState) => void;
  signin: SigninState;
  setSignin: (signin: SigninState) => void;
  otp: string[];
  setOtpDigit: (index: number, value: string) => void;
  resetOtp: () => void;
};

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (user, token) => set({ user, token }),
      logout: () => set({ user: null, token: null }),

      signup: {
        email: "",
        password: "",
        confirmpassword: "",
      },
      setSignup: (signup) => set({ signup }),

      signin: {
        email: "",
        password: "",
      },
      setSignin: (signin) => set({ signin }),

      otp: Array(6).fill(""),
      setOtpDigit: (index, value) =>
        set((state) => {
          const updated = [...state.otp];
          updated[index] = value;
          return { otp: updated };
        }),

      resetOtp: () => set({ otp: Array(6).fill("") }),
    }),
      {
        name: "auth-storage",
        storage: createJSONStorage(() => localStorage), // Fix: Wrap localStorage with createJSONStorage
        partialize: (state) => ({ user: state.user }),
      }
  )
);
