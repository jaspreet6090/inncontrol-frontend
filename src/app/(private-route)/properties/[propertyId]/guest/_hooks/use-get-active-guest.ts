import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface Response {
  data: TGuestManagement[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

export default function useGetActiveGuests(
  page: number,
  floorId?: string,
  roomId?: string,
  paymentStatus?: string,
  search?: string
) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";

  return useQuery({
    queryKey: [
      "assignedTenants",
      propertyId,
      page,
      floorId,
      roomId,
      paymentStatus,
      search,
    ],
    queryFn: async () => {
      const response = await request<Response>({
        url: "/assigned-tenants/active",
        params: {
          propertyId,
          ...(page && { page }),
          ...(floorId && { floorId }),
          ...(roomId && { roomId }),
          ...(paymentStatus && { paymentStatus }),
          ...(search && { search }),
        },
      });
      return response;
    },
    placeholderData: keepPreviousData,
  });
}
