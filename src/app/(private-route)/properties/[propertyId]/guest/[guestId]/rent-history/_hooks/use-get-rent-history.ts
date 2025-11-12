import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

type Data = {
  data: {
    name: string;
    rentHistory: TRentHistory[];
  };
  totalPages: number;
  currentPage: number;
};
export default function useGetRentHistory(
  guestId: string,
  page: number,
  limit: number
) {
  return useQuery({
    queryKey: ["rent-history", guestId],
    queryFn: async () => {
      const response = await request<Data>({
        url: `transactions/active/${guestId}`,
        params: {
          page,
          limit,
        },
      });

      return response;
    },
  });
}
