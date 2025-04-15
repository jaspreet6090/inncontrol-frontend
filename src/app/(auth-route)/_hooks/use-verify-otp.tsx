"use client";
import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";

const validator = z.object({
  otp: z
    .array(z.string().regex(/^\d$/, "Each OTP digit must be a single number"))
    .length(6, "OTP must be exactly 6 digits"),
});
export const useVerifyOtp = () => {
    const email = useAuthStore((state) => state.signup.email); // Get email from Zustand store
    const setAuth = useAuthStore((state) => state.setAuth); // Access setAuth from Zustand
    const router = useRouter();
  
    return useMutation({
      mutationFn: async (params: z.infer<typeof validator>) => {
        const data = await validator.parseAsync(params);
        // Send OTP and email for verification
        return request<{ user: TUser; token: string }>({
          url: "auth/verify",
          method: "POST",
          data: { email, otp: data.otp.join("") },
        });
      },
      onMutate: () => toast.loading("Verifying OTP..."),
      onSuccess: (data) => {
        toast.dismiss(); // Dismiss loading toast
        toast.success("Account verified successfully!");
        console.log(data);
        // Save user and token in Zustand
        setAuth(data.user, data.token);
        
        console.log(useAuthStore.getState( ).user);
        // Redirect to the next page (e.g., dashboard or home)
        router.push("/dashboard"); // Update this to your desired path
      },
      onError: (error, _, id) => {
        toast.error(parseError(error), { id });
      },
    });
  };