import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";

type TResponse = {
  data: TWardan[];
  nextCursor: string | null;
};

export default function useGetAllAssignedWardans() {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useInfiniteQuery({
    queryKey: ["get-all-assigned-wardans"],
    queryFn: ({ pageParam }: { pageParam?: string }) => {
      return request<TResponse>({
        url: `auth/wardens/property`,
        method: "GET",
        params: { ...(pageParam && { cursor: pageParam }), propertyId },
      });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
