"use client";
import { useMutation } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";

const validator = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const useSignIn = () => {
  const router = useRouter();
  return useMutation({
    mutationFn: async (params: z.infer<typeof validator>) => {
      const data = await validator.parseAsync(params);
      return request<{ user: TUser; token: string }>({
        url: "auth/login",
        method: "POST",
        data,
      });
    },
    onMutate: () => toast.loading("Please wait"),
    onSuccess: (data) => {
      toast.dismiss();
      toast.success("Account logged in successfully");
      // Save user and token in Zustand
      useAuthStore.getState().setAuth(data.user, data.token);
      router.push("/dashboard");
    },
    onError: (error, _, id) => {
      toast.error(parseError(error), { id });
    },
  });
};
