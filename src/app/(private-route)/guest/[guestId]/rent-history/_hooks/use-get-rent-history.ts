import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

type Data = {
  _id: string;
  useId: string;
  assignedTenantId: string;
  propertyId: {
    _id: string;
    name: string;
  };
  amount: number;
  type: string;
  method: string;
  date: Date;
  note: string;
  createdById: {
    _id: string;
    name: string;
    email: string;
  };
  createdAt: string;
  updatedAt: string;
};
export default function useGetRentHistory(guestId: string) {
  return useQuery({
    queryKey: ["rent-history", guestId],
    queryFn: async () => {
      const response = await request<ApiResponse<Data>>({
        url: `transactions/active/${guestId}`,
      });

      return response.data;
    },
  });
}
