import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { useInfiniteQuery } from "@tanstack/react-query";

type Response = {
  data: {
    _id: string;
    email: string;
    username: string;
    floorNumber: number;
    roomNumber: string;
  }[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
};

export default function useGetActiveTenants(search: string) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";

  if (!propertyId) {
    throw new Error("Property ID is required to fetch active tenants.");
  }
  return useInfiniteQuery({
    queryKey: ["active-tenants", propertyId, search],
    queryFn: async ({ pageParam = 1 }) => {
      const response = await request<Response>({
        url: "/assigned-tenants/active",
        params: {
          propertyId,
          ...(pageParam && { page: pageParam }),
          search,
        },
      });
      return response;
    },
    getNextPageParam: (lastPage) => {
      const nextPage = lastPage.currentPage + 1;

      if (lastPage.totalPages === 0 || nextPage > lastPage.totalPages) {
        return undefined; // No more pages
      }

      return nextPage;
    },
    initialPageParam: 1,
  });
}
