import request from "@/helpers/request";
import { keepPreviousData, useQuery } from "@tanstack/react-query";

interface ResponseType {
  page: number;
  totalPages: number;
  totalDues: number;
  data: TDue[];
}
export default function useGetAllDues(page: number, propertyId: string) {
  return useQuery({
    queryKey: ["property-dues", page],
    queryFn: async () => {
      const response = await request<ResponseType>({
        url: `get/dues`,
        params: {
          page,
          limit:20,
          propertyId,
        },
      });

      return response;
    },

    placeholderData: keepPreviousData,
  });
}
