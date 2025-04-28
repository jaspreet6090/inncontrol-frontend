import request from "@/helpers/request";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface Response {
  data: {
    _id: string;
    email: string;
    username: string;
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

export default function useGetGuests(propertyId: string, page: number) {
  return useQuery({
    queryKey: ["assignedTenants", page],
    queryFn: async () => {
      const response = await request<Response>({
        url: "/assigned-tenants/all",
        params: {
          propertyId,
          page,
        },
      });
      return response;
    },
    //keep previous data when refetching
    placeholderData: keepPreviousData,
  });
}
