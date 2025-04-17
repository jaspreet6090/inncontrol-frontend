"use client";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

export const useLogout = () => {
  const router = useRouter();
  const queryClient = useQueryClient();

  return () => {
    if (!useAuthStore.getState().token) {
      toast.error("You are not logged in");
      return;
    }

    useAuthStore.getState().logout();
    queryClient.clear(); // ✅ Clear React Query cache
    toast.success("Logged out successfully");
    router.push("/sign-in");
  };
};
