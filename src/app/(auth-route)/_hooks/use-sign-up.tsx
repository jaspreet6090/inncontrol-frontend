"use client";
import { useMutation} from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";

const validator = z
  .object({
    email: z.string().email(),
    password: z.string().min(8),
    confirmpassword: z.string().min(8),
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
        data: { email: data.email, password: data.password },
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: () => {
      toast.dismiss();
      toast.success("Account created successfully");
      router.push("/verify-otp");
    },
    onError: (error, _, id) => {
      toast.error(parseError(error), { id });
    },
  });
};
