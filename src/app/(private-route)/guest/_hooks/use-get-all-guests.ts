"use  client";
import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { useInfiniteQuery } from "@tanstack/react-query";

export default function useGetAllGuests(search: string) {
  const currentUser = useGetCurrentUser();
  return useInfiniteQuery({
    queryKey: ["all-guests"],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return (await request)<{ data: TAllGuest[]; cursor?: string }>({
        url: "assigned-tenants/all",
        params: {
          search,
          propertyId: currentUser.data?.propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: ({ cursor }) => cursor,
  });
}
