"use client";
import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";


const validator = z
  .object({
    name: z.string().min(3),
    email: z.string().email(),
    password: z.string().min(8),
    confirmpassword: z.string().min(8),
    phoneNumber: z.string().min(10).max(12),
    currency: z.string().min(1),
  })
  .refine((data) => data.password === data.confirmpassword, {
    message: "Passwords do not match",
    path: ["confirmpassword"],
  });

export const useSignUp = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: async (params: z.infer<typeof validator>) => {
      const data = await validator.parseAsync(params);
      return request<TUser>({
        url: "auth/signup",
        method: "POST",
        data: {
          email: data.email,
          password: data.password,
          name: data.name,
          phoneNumber: data.phoneNumber,
          currency: data.currency,
        },
      });
    },
    onMutate: () => toast.loading("Please wait", { id: "sign-up" }),
    onSuccess: () => {
      toast.success("Account created successfully", {
        description: "Redirecting to verify your account...",
        id: "sign-up",
      });

      router.push("/verify-otp");
     
    },
    onError: (error) => {
      toast.error(parseError(error), { id: "sign-up" });
    },
  });
};
