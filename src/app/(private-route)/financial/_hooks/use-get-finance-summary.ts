import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

type Data = {
  month: string;
  totalIncome: number;
  totalCollection?: number;
  categoryWiseCollection: {
    totalAmount: number;
    category: string;
  }[];
};

export function useGetFinanceSummary(propertyId: string) {
  return useQuery({
    queryKey: ["finance-summary"],
    queryFn: async () => {
      const response = await request<Data>({
        url: `/finance/monthly-category-income`,
        params: {
          propertyId,
        },
      });
      return response;
    },
  });
}
