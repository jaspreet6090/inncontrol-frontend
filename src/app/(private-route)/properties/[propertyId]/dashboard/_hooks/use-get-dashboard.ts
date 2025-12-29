import request from "@/helpers/request";
import { useQuery } from "@tanstack/react-query";

interface Data {
  month: string;
  monthCollection: number;
  last6MonthsCollection: {
    month: string;
    total: number;
  }[];
  metrics: {
    title: string;
    items: {
      title: string;
      value: number;
    }[];
  }[];
}
export default function useGetDashboardMetrics(propertyId: string) {
  return useQuery({
    queryKey: ["dashboard-metrics", propertyId],
    queryFn: async () => {
      const response = await request<ApiResponse<Data>>({
        url: `/dashboard`,
        params: {
          propertyId,
        },
      });
      console.log(response);
      return response.data;
    },
  });
}
