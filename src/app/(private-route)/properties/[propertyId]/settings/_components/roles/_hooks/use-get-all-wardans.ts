import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

type TResponse = {
  data: TWardan[];
  nextCursor: string | null;
};

export default function useGetAllWardans() {
  return useInfiniteQuery({
    queryKey: ["get-all-wardans"],
    queryFn: ({ pageParam }: { pageParam?: string }) => {
      return request<TResponse>({
        url: `auth/wardens`,
        method: "GET",
        params: { ...(pageParam && { cursor: pageParam }) },
      });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor,
  });
}
