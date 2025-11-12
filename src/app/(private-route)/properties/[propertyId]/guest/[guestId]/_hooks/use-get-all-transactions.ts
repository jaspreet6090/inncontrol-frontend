import request from "@/helpers/request";
import { usePropertyIdStore } from "@/hooks/use-propertyId";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface ResponseType {
  page: number;
  totalPages: number;
  totalDues: number;
  data: TDue[];
}
export default function useGetAllTransactions(
  page: number,
  limit?: number,
  tenantId?: string
) {
  const propertyId = usePropertyIdStore((state) => state.propertyId) ?? "";
  return useQuery({
    queryKey: ["dues", page, limit, tenantId],
    queryFn: async () => {
      const response = await request<ResponseType>({
        url: `get/dues`, 
        params: {
          page,
          limit: limit || 10,
          tenantId,
          propertyId
        },
      });

      return response;
    },

    placeholderData: keepPreviousData,
  });
}
