"use client";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useQuery } from "@tanstack/react-query";

type data = {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
};
export default function useGetGuestStats() {
  const currentUser = useGetCurrentUser();

  return useQuery({
    queryKey: ["guest-stats"],
    queryFn: () => {
      return request<ApiResponse<data>>({
        url: "assigned-tenants/stats",
        params: {
          propertyId: currentUser.data?.propertyId,
        },
      });
    },
  });
}
