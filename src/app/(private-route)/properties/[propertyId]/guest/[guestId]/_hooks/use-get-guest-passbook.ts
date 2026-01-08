import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

type Response = {
  data?: TGuestPassbook[];
  nextCursor?: string;
  hasMore?: boolean;
};
export default function useGetGuestPassbook(tenantId: string) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useInfiniteQuery({
    queryKey: ["guest-passbook", tenantId],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return request<Response>({
        url: `assigned-tenants/passbook`,
        method: "GET",
        params: {
          tenantId,
          propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: ({ nextCursor }) => nextCursor,
  });
}
