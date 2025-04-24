"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import z from "zod";
import { toast } from "sonner";
import parseError from "@/helpers/parse-error";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/app/(auth-route)/_hooks/auth-store";
import { setCookie } from "cookies-next/client";

const validator = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});

export const useSignIn = () => {
  const router = useRouter();
  const queryClient = useQueryClient();
  const store = useAuthStore();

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

      store.resetSignin();
      setCookie("token", data.token, {
        expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), //7 days,
      
      });
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
      router.push("/dashboard");
    },
    onError: (error, _, id) => {
      store.resetSignin();
      toast.error(parseError(error), { id });
    },
  });
};
