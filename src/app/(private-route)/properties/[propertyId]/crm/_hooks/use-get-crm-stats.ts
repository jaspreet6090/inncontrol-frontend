import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";

type TResponse = {
  propertyId: string;
  announcementCount: number;
  leadCount: number;
  activeTenantCount: number;
};
export default function useGetCrmStats() {
  const { data: currentUser } = useGetCurrentUser();
  const propertyId = currentUser?.propertyId || "";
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
