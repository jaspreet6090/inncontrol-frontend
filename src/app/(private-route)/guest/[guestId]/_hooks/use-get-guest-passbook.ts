import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetGuestPassbook(tenantId: string) {
  return useInfiniteQuery({
    queryKey: ["guest-passbook", tenantId],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return request<TGuestPassbook[]>({
        url: `assigned-tenants/passbook`,
        method: "GET",
        params: {
          tenantId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: () => {
      return undefined;
    },
  });
}
