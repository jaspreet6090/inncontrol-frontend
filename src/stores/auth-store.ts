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
};
type AuthState = {
  token: string | null;
  setToken: (token: string) => void;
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
      setToken: (token) => set({ token }),

      logout: () => {
        set({ token: null })
        // also clear localStorage if needed manually:
        localStorage.removeItem("auth-storage"); 
      },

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
      partialize: (state) => ({
        token: state.token,
      }),
    }
  )
);
