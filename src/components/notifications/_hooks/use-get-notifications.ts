import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useInfiniteQuery } from "@tanstack/react-query";

export default function useGetNotification() {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useInfiniteQuery({
    queryKey: ["all-notifications"],
    queryFn: ({ pageParam }: { pageParam: string }) => {
      return request<{ data: TNotification[]; cursor?: string }>({
        url: "get/notifications",
        params: {
          limit: 10,
          propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    getNextPageParam: (lastPage) => lastPage.cursor,
    initialPageParam: "",
    refetchInterval: 60 * 60 * 1000, // refetch every hour
    enabled: !!propertyId, // only run when propertyId is available
  });
}
