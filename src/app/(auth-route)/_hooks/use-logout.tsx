"use client";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { getToken } from "@/lib/local-storage";
import { deleteCookie, getCookie } from "cookies-next/client";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  const token = getCookie("token");
  console.log(token);
  return () => {
    if (!token) {
      toast.error("You are not logged ins");
      return;
    }

    deleteCookie("token");

    queryClient.clear();
    toast.success("Logged out successfully");
    router.push("/sign-in");
  };
};
