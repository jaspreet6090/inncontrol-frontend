import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetLeads(propertyId: string, limit: number = 10) {
  return useInfiniteQuery({
    queryKey: ["leads", propertyId],
    queryFn: ({ pageParam }) => {
      return request<{ leads: TLead[]; nextCursor?: string }>({
        url: `/lead`,
        method: "GET",
        params: {
          propertyId,
          limit,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
