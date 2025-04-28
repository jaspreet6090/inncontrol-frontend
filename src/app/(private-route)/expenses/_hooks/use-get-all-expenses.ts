import request from "@/helpers/request";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface ResponseType {
  page: number;
  totalPages: number;
  totalExpenses: number;
  data: TExpense[];
}
export default function useGetAllExpenses(page: number,limit?: number) {
  return useQuery({
    queryKey: ["expense", page, limit],
    queryFn: async () => {
      const response = await request<ResponseType>({
        url: `expense/all`,
        params: {
          page,
          limit: limit || 10,
        },
      });

      return response;
    },

    placeholderData: keepPreviousData,
  });
}
