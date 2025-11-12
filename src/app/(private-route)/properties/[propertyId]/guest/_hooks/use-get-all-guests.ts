"use  client";
import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useInfiniteQuery } from "@tanstack/react-query";

export default function useGetAllGuests(
  search: string,
  type: "Refund" | "Due" | "All"
) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useInfiniteQuery({
    queryKey: ["all-guests", type],
    queryFn: async ({ pageParam }: { pageParam: string }) => {
      return (await request)<{ data: TAllGuest[]; cursor?: string }>({
        url: "assigned-tenants/all",
        params: {
          limit: 12,
          search,
          ...(type !== "All" && { type }),
          propertyId,
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: ({ cursor }) => cursor,
  });
}
