import { useQuery } from "@tanstack/react-query";
import request from "@/helpers/request";

export default function useDownloadFinance(
  propertyId: string,
  from?: Date,
  to?: Date
) {
  return useQuery({
    queryKey: ["finance-report", propertyId, from, to],
    queryFn: async () => {
      return await request<Blob>({
        method: "GET",
        url: "finance/reports/pdf",
        params: {
          propertyId,
          from: from?.toISOString(),
          to: to?.toISOString(),
        },
        responseType: "blob", // important
      });
    },
    enabled: !!propertyId || !!from || !!to, // only run if propertyId exists
  });
}
