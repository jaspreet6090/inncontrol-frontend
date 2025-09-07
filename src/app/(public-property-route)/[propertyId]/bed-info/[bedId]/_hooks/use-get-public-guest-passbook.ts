import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetPublicGuestPassbook(
  tenantId: string,
  propertyId: string
) {
  return useInfiniteQuery({
    queryKey: ["public-guest-passbook", tenantId],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return request<{ entries: TGuestPassbook[] }>({
        url: `public/passbook`,
        method: "GET",
        params: {
          tenantId,
          propertyId,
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
