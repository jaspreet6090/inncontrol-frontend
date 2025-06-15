"use  client";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useInfiniteQuery } from "@tanstack/react-query";

export default function useGetAllGuests(
  search: string,
  type: "Refund" | "Due" | "All"
) {
  const currentUser = useGetCurrentUser();
  return useInfiniteQuery({
    queryKey: ["all-guests", type],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return (await request)<{ data: TAllGuest[]; cursor?: string }>({
        url: "assigned-tenants/all",
        params: {
          limit: 12,
          search,
          ...(type !== "All" && { type }),
          propertyId: currentUser.data?.propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: ({ cursor }) => cursor,
  });
}
