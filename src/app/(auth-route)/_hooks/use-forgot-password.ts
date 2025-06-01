"use client";
import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";

const validator = z.object({
  email: z.string().email(),
  newPassword: z.string().min(8),
  otp: z
    .array(z.string().regex(/^\d$/, "Each OTP digit must be a single number"))
    .length(6, "OTP must be exactly 6 digits"),
});

export const useSetNewPassword = () => {
  const router = useRouter();

  const store = useAuthStore();

  return useMutation({
    mutationFn: async (params: z.infer<typeof validator>) => {
      const data = await validator.parseAsync(params);
      return request({
        url: "auth/password/verify-otp",
        method: "POST",
        data: {
          ...data,
          otp: data.otp.join(""),
        },
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Password changed successfully");

      store.resetForgotPassword();

      router.push("/sign-in");
    },
    onError: (error, _, id) => {
      toast.error(parseError(error), { id });
    },
  });
};

export function useSendForgotOtp(setStep: (step: number) => void) {
  return useMutation({
    mutationFn: async (email: string) => {
      return request({
        url: "auth/password/forgot",
        method: "POST",
        data: {
          email,
        },
      });
    },
    onMutate: () => toast.loading("Please"),
    onSuccess: () => {
      toast.dismiss();
      toast.success(`Otp sent successfully`);
      setStep(1);
    },
    onError: (error, _, id) => {
      toast.error(parseError(error), { id });
    },
  });
}
