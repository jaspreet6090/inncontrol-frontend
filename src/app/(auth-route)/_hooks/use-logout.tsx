import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth-store";
import { toast } from "sonner";

export const useLogout = () => {
  const router = useRouter();

  return () => {
    if (!useAuthStore.getState().token) {
      toast.error("You are not logged in");
      return;
    }

    useAuthStore.getState().logout();
    toast.success("Logged out successfully");
    router.push("/sign-in");
  };
};
