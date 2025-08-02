import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetAdvanceUsers(propertyId: string) {
  return useInfiniteQuery({
    queryKey: ["advance-users", propertyId],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return await request<{ advanceUsers: TAdvanceUser[]; nextCursor?: string }>({
        url: `advance-user`,
        params: {
          propertyId,
          limit: 9,
          ...(pageParam && { cursor: pageParam }),
        },
        method: "GET",
      });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => {
      return lastPage.nextCursor || undefined;
    },
  });
}
