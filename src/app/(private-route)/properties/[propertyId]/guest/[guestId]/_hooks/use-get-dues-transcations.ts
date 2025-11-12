import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useGetDuesTransactions(tenantId: string) {
  return useQuery({
    queryKey: ["dues-transactions", tenantId],
    queryFn: async () => {
      return request({
        url: `profile/get/dues/transaction`,
        method: "GET",
        params: {
          tenantId,
        },
      });
    },
  });
}
