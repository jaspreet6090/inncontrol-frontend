import request from "@/helpers/request";
import { useGetCurrentUser } from "@/hooks/use-get-current-user";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface ResponseType {
  page: number;
  totalPages: number;
  totalDues: number;
  data: TTransaction[];
}
export default function useGetAllTransactions(
  page: number,
  limit?: number,
  tenantId?: string
) {
  const currentUser = useGetCurrentUser();
  return useQuery({
    queryKey: ["transactions", page, limit, tenantId],
    queryFn: async () => {
      const response = await request<ResponseType>({
        url: `get/dues`,
        params: {
          page,
          limit: limit || 10,
          tenantId,
          propertyId: currentUser.data?.propertyId
        },
      });

      return response;
    },

    placeholderData: keepPreviousData,
  });
}
