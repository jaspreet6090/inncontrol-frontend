"use client";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useQuery } from "@tanstack/react-query";

type data = {
  totalTenants: number;
  activeTenants: number;
  inactiveTenants: number;
};
export default function useGetGuestStats() {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";

  return useQuery({
    queryKey: ["guest-stats"],
    queryFn: () => {
      return request<ApiResponse<data>>({
        url: "assigned-tenants/stats",
        params: {
          propertyId
        },
      });
    },
  });
}
