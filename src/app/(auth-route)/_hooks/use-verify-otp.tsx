"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";
import { setCookie } from "cookies-next/client";

const validator = z.object({
  otp: z
    .array(z.string().regex(/^\d$/, "Each OTP digit must be a single number"))
    .length(6, "OTP must be exactly 6 digits"),
});
export const useVerifyOtp = () => {
  const email = useAuthStore((state) => state.signup.email); // Get email from Zustand store
  const router = useRouter();
  const queryClient = useQueryClient();
  const store = useAuthStore();

  return useMutation({
    mutationFn: async (params: z.infer<typeof validator>) => {
      const data = await validator.parseAsync(params);
      // Send OTP and email for verification
      return request<{ user: TUser; token: string }>({
        url: "auth/signup/verify",
        method: "POST",
        data: { email, otp: data.otp.join("") },
      });
    },
    onMutate: () => toast.loading("Verifying OTP..."),
    onSuccess: (data) => {
      toast.dismiss(); // Dismiss loading toast
      toast.success("Account verified successfully!");

      setCookie("token", data.token, {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), //7 days,
      });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      router.push("/dashboard");

      // Delayed reset
      setTimeout(() => {
        store.resetSignup();
      store.resetOtp();
      }, 1000);
      
    },
    onError: (error, _, id) => {
      store.resetOtp();
      toast.error(parseError(error), { id });
    },
  });
};
