import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useInfiniteQuery } from "@tanstack/react-query";

export default function useGetAllFinances() {
  const currentUser = useGetCurrentUser();
  const propertyId = currentUser.data?.propertyId ?? "";
  return useInfiniteQuery({
    queryKey: ["all-finances"],
    queryFn: ({ pageParam }: { pageParam: string }) => {
      return request<{ entries: TFinance[]; cursor?: string }>({
        url: "/finance/finance-entries",
        params: {
          limit: 10,
          propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    getNextPageParam: (lastPage) => lastPage.cursor,
    initialPageParam: "",
    enabled: !!propertyId, // only run when propertyId is available
  });
}
