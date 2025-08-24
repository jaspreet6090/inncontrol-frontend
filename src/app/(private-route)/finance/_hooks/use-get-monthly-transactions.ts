import { useInfiniteQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

type TFilterOptions = {
  month?: number;
  year?: number;
  limit?: number;
  guestName?: string;
};

type Response = {
  data: TTransaction[];
  nextCursor?: string;
  month: number;
  year: number;
  totalAmount: number;
};
export default function useGetMonthlyTransactions(
  filterOptions: TFilterOptions,
  propertyId: string
) {
  return useInfiniteQuery({
    queryKey: [
      "monthly-transactions",
      filterOptions.month,
      filterOptions.year,
      filterOptions.guestName,
    ],
    queryFn: async ({ pageParam }) => {
      return await request<Response>({
        method: "GET",
        url: `finance/monthly-transaction-stats`,
        params: {
          propertyId,
          limit: filterOptions.limit ?? 10,
          ...(filterOptions.month && { month: filterOptions.month }),
          ...(filterOptions.year && { year: filterOptions.year }),
          ...(filterOptions.guestName && {
            guestName: filterOptions.guestName,
          }),
          ...(pageParam && { cursor: pageParam }),
        },
      });
    },
    initialPageParam: "",
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}
