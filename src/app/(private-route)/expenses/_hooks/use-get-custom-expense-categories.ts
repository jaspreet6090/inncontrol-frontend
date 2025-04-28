// /expense/expense-categories

import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";


interface TExpenseCategory {
    _id: string;
    name: string;
    icon: string;
    description?: string;
}
export default function useGetCustomExpenseCategories() {
  return useQuery({
    queryKey: ["custom-expense-categories"],
    queryFn: async () => {
      const response = await request<ApiResponse<TExpenseCategory[]>>({
        url: `expense/expense-categories`,
      });
      console.log(response.data);
      return response.data;
    },
  });
}
