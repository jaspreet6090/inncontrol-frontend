"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import request from "@/helpers/request";
import parseError from "@/helpers/parse-error";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      return request({
        url: "/logout",
        method: "POST",
      });
    },
    onMutate: () => toast.loading("Please wait..."),
    onSuccess: () => {
      toast.dismiss();
      queryClient.clear();
      toast.success("Logged out successfully");
      router.push("/sign-in");
    },
    onError: (error) => toast.error(parseError({ error })),
  });
};
