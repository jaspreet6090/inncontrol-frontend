import request from "@/helpers/request";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface Response {
  data: {
    _id: string;
    email: string;
    username: string;
    startDate: string;
    floorNumber: number;
    roomNumber: string;
    paymentMethod: PaymentMethod;
    totalAmount: number;
    pendingAmount: number;
    paymentStatus: PaymentStatus;
    paidAmount: number;
  }[];
  currentPage: number;
  totalPages: number;
  totalCount: number;
}

export default function useGetActiveGuests(
  propertyId: string,
  page: number,
  floorId?: string,
  roomId?: string,
  paymentStatus?: string,
  search?: string,
) {
  return useQuery({
    queryKey: [
      "assignedTenants",
      propertyId,
      page,
      floorId,
      roomId,
      paymentStatus,
      search
    ],
    queryFn: async () => {
      const response = await request<Response>({
        url: "/assigned-tenants/active",
        params: {
          propertyId,
          page,
          ...(floorId && { floorId }),
          ...(roomId && { roomId }),
          ...(paymentStatus && { paymentStatus }),
          ...(search && { search })
        },
      });
      return response;
    },
    placeholderData: keepPreviousData,
  });
}
