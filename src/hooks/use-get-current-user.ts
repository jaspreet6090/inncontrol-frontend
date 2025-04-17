import { useAuthStore } from "@/stores/auth-store";
import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";





export const useGetCurrentUser = () => {
  const token = useAuthStore((state) => state.token);

  return useQuery({
    queryKey: ["current-user"],
    queryFn: async (): Promise<TUser> => {
      const res = await request<ApiResponse<TUser>>({
        url: "/auth/user/current",
      });
      return res.data;
    },
    enabled: !!token,
    staleTime: 1000 * 60 * 5,
  });
};