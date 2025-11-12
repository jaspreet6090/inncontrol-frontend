// /expense/metrics

import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

interface Data {
  totalExpense: number;
  month: string;
  lastMonthTotal: number;
  percentChange: string;
  trend: string;
  categories: {
    totalAmount: number;
    categoryName: string;
    categoryId: string;
    icon: string;
  }[];
}
export default function useGetExpenseMetrics() {
  return useQuery({
    queryKey: ["expense-metrics"],
    queryFn: async () => {
      const response = await request<ApiResponse<Data>>({
        url: `/expense/metrics`,
      });
      console.log(response);
      return response.data;
    },
  });
}
