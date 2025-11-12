import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

import { usePropertyIdStore } from "@/hooks/use-propertyId";

type TResponse = {
  propertyId: string;
  announcementCount: number;
  leadCount: number;
  activeTenantCount: number;
};
export default function useGetCrmStats() {
 const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useQuery({
    queryKey: ["crm-stats"],
    queryFn: async () => {
      return await request<TResponse>({
        url: "/crm/stats",
        method: "GET",
        params: { propertyId },
      });
    },
  });
}
